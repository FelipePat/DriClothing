import { validateCartLine } from "@/modules/cart/cart";
import { calcSubtotal, calcTotal, generateOrderNumber } from "@/lib/order-utils";
import { quoteShipping as defaultQuoteShipping } from "@/modules/shipping/quote";
import type { CheckoutInput } from "./schemas";

type PaymentProviderLike = {
  createPayment: (input: any) => Promise<{
    provider: "MERCADOPAGO" | "MOCK";
    providerPaymentId: string;
    status: "PENDING" | "FAILED";
    checkoutUrl?: string;
    raw?: unknown;
  }>;
};

export type CreateOrderDeps = {
  prisma: any;
  provider: PaymentProviderLike;
  providerName: "MERCADOPAGO" | "MOCK";
  baseUrl: string;
  quoteShipping?: typeof defaultQuoteShipping;
};

export type CreateOrderResult = { orderNumber: string; checkoutUrl?: string };

export class CheckoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CheckoutError";
  }
}

export async function createOrderWithPayment(params: {
  deps: CreateOrderDeps;
  cartToken: string;
  input: CheckoutInput;
}): Promise<CreateOrderResult> {
  const { deps, cartToken, input } = params;
  const { prisma, provider, providerName, baseUrl } = deps;

  const cart = await prisma.cart.findUnique({
    where: { sessionToken: cartToken },
    include: {
      items: {
        include: {
          variant: { include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 } } } } }
        }
      }
    }
  });

  if (!cart || cart.status !== "OPEN" || cart.items.length === 0) {
    throw new CheckoutError("Seu carrinho está vazio.");
  }

  for (const it of cart.items) {
    const v = it.variant;
    const p = v.product;
    const issue = validateCartLine({
      variantId: v.id,
      quantity: it.quantity,
      unitPriceCents: v.priceCents,
      stockQty: v.stockQty,
      active: v.active,
      productStatus: p.status
    });
    if (issue) {
      throw new CheckoutError(`${p.name} (${v.size}): ${issue.message}`);
    }
  }

  const subtotalCents = calcSubtotal(cart.items.map((it: any) => ({ unitPriceCents: it.variant.priceCents, quantity: it.quantity })));

  const quoteShipping = deps.quoteShipping ?? defaultQuoteShipping;
  const shippingQuote = await quoteShipping({
    cep: input.cep,
    weightGrams: cart.items.reduce((s: number, it: any) => s + (it.variant.weightGrams ?? 300) * it.quantity, 0),
    declaredValueCents: subtotalCents
  });
  if (!shippingQuote.valid) throw new CheckoutError(shippingQuote.message || "CEP inválido.");

  const selected = shippingQuote.options.find((o) => o.id === input.shippingRuleId && o.method === input.shippingMethod);
  if (!selected) {
    throw new CheckoutError("Opção de frete inválida. Recalcule o frete.");
  }
  if (!selected.available || selected.priceCents === null) {
    throw new CheckoutError(selected.reason || "Frete indisponível para esta opção. Selecione outra opção.");
  }

  const shippingCents = selected.priceCents;
  const totalCents = calcTotal(subtotalCents, shippingCents, 0);

  const addressSnapshot = {
    fullName: input.fullName,
    email: input.email,
    phone: input.phone,
    document: input.document ?? null,
    cep: input.cep,
    street: input.street,
    number: input.number,
    complement: input.complement ?? null,
    district: input.district,
    city: input.city,
    state: input.state,
    country: "BR"
  };

  const orderNumber = generateOrderNumber();

  const order = await prisma.$transaction(async (tx: any) => {
    // Revalida e decrementa estoque atomicamente (condicional para evitar oversell)
    for (const it of cart.items) {
      const fresh = await tx.productVariant.findUnique({
        where: { id: it.variantId },
        include: { product: { select: { status: true, name: true } } }
      });
      if (!fresh) throw new CheckoutError(`Variante não encontrada: ${it.variantId}`);
      const issue = validateCartLine({
        variantId: fresh.id,
        quantity: it.quantity,
        unitPriceCents: fresh.priceCents,
        stockQty: fresh.stockQty,
        active: fresh.active,
        productStatus: fresh.product.status
      });
      if (issue) throw new CheckoutError(`${fresh.product.name} (${fresh.size}): ${issue.message}`);

      const updated = await tx.productVariant.updateMany({
        where: { id: fresh.id, stockQty: { gte: it.quantity }, active: true },
        data: { stockQty: { decrement: it.quantity } }
      });
      if (updated.count !== 1) {
        throw new CheckoutError(`${fresh.product.name} (${fresh.size}): estoque insuficiente no momento da confirmação.`);
      }
    }

    const created = await tx.order.create({
      data: {
        number: orderNumber,
        email: input.email,
        phone: input.phone,
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
        shippingStatus: "PENDING",
        currency: "BRL",
        subtotalCents,
        discountCents: 0,
        shippingCents,
        totalCents,
        shippingMethod: `${selected.method}:${selected.id}`,
        shippingZone: selected.zone,
        shippingEtaDays: selected.etaDays ?? null,
        paymentProvider: providerName,
        paymentMethod: input.paymentMethod,
        addressSnapshot: addressSnapshot as any,
        items: {
          create: cart.items.map((it: any) => ({
            variantId: it.variantId,
            productName: it.variant.product.name,
            variantSku: it.variant.sku,
            variantSize: it.variant.size,
            variantColor: it.variant.color,
            unitPriceCents: it.variant.priceCents, // preço atual revalidado
            quantity: it.quantity,
            lineTotalCents: it.variant.priceCents * it.quantity,
            imageUrl: it.variant.product.images[0]?.url ?? null
          }))
        }
      }
    });

    // Movimentos de estoque (reserva no pedido)
    for (const it of cart.items) {
      await tx.inventoryMovement.create({
        data: {
          variantId: it.variantId,
          delta: -it.quantity,
          reason: "ORDER_RESERVED",
          orderId: created.id,
          note: `Reserva pedido ${orderNumber}`
        }
      });
    }

    // NÃO converte carrinho aqui: só converte após pagamento criado com sucesso.
    return created;
  });

  let payment;
  try {
    payment = await provider.createPayment({
      orderId: order.id,
      orderNumber: order.number,
      amountCents: totalCents,
      description: `DRIL - Pedido ${order.number}`,
      payer: { name: input.fullName, email: input.email, phone: input.phone },
      method: input.paymentMethod,
      notificationUrl: `${baseUrl}/api/webhooks/mercadopago`,
      backUrl: `${baseUrl}/pedido/${order.number}/retorno`
    });
  } catch (e: unknown) {
    // Compensação: evita estoque/carrinho presos quando provider falha após commit do pedido.
    await compensateFailedPayment(prisma, {
      orderId: order.id,
      orderNumber,
      cartId: cart.id,
      items: cart.items.map((it: any) => ({ variantId: it.variantId, quantity: it.quantity })),
      reason: e instanceof Error ? e.message : "payment_create_failed"
    }).catch(() => null);
    throw new CheckoutError("Não foi possível iniciar o pagamento. Nenhuma cobrança foi confirmada e o pedido foi cancelado. Tente novamente.");
  }

  try {
    await prisma.$transaction(async (tx: any) => {
      await tx.paymentTransaction.create({
        data: {
          orderId: order.id,
          provider: payment.provider,
          providerPaymentId: payment.providerPaymentId,
          idempotencyKey: `order:${order.id}:create`,
          method: input.paymentMethod,
          status: payment.status === "FAILED" ? "FAILED" : "PENDING",
          amountCents: totalCents,
          rawStatus: payment.status,
          errorMessage: payment.status === "FAILED" ? String((payment.raw as any)?.error || "Falha ao criar pagamento") : null
        }
      });

      const orderUpdate: any = {
        paymentReference: payment.providerPaymentId,
        paymentMethod: input.paymentMethod
      };
      if (payment.status === "FAILED") {
        orderUpdate.status = "CANCELED";
        orderUpdate.paymentStatus = "FAILED";
      }
      await tx.order.update({ where: { id: order.id }, data: orderUpdate });

      if (payment.status === "FAILED") {
        // Falha conhecida do provider (sem exception): compensa estoque e libera carrinho.
        for (const it of cart.items) {
          await tx.productVariant.update({ where: { id: it.variantId }, data: { stockQty: { increment: it.quantity } } });
          await tx.inventoryMovement.create({
            data: {
              variantId: it.variantId,
              delta: it.quantity,
              reason: "ORDER_CANCELED",
              orderId: order.id,
              note: `Compensação automática: falha ao criar pagamento (${orderNumber})`
            }
          });
        }
        await tx.cart.update({ where: { id: cart.id }, data: { status: "OPEN" } });
      } else {
        await tx.cart.update({ where: { id: cart.id }, data: { status: "CONVERTED" } });
      }
    });
  } catch (e: unknown) {
    // Persistência falhou após provider responder. Se pagamento não foi criado como FAILED, tentamos compensar estado local.
    // (Não cancelamos pagamento externo aqui; operador pode reconciliar pelo paymentReference se existir.)
    await compensateFailedPayment(prisma, {
      orderId: order.id,
      orderNumber,
      cartId: cart.id,
      items: cart.items.map((it: any) => ({ variantId: it.variantId, quantity: it.quantity })),
      reason: e instanceof Error ? e.message : "payment_persist_failed"
    }).catch(() => null);
    throw new CheckoutError("Erro ao registrar o pagamento do pedido. O pedido foi cancelado para evitar inconsistência. Tente novamente.");
  }

  if (payment.status === "FAILED") {
    throw new CheckoutError("Não foi possível iniciar o pagamento no provedor. Tente novamente ou escolha outro método.");
  }

  return { orderNumber, checkoutUrl: payment.checkoutUrl };
}

export async function compensateFailedPayment(
  prisma: any,
  params: { orderId: string; orderNumber: string; cartId: string; items: Array<{ variantId: string; quantity: number }>; reason: string }
) {
  await prisma.$transaction(async (tx: any) => {
    const order = await tx.order.findUnique({ where: { id: params.orderId }, select: { id: true, status: true } });
    if (!order) return;
    // Idempotência da compensação: só compensa pedido pendente.
    if (order.status !== "PENDING_PAYMENT") return;

    await tx.order.update({
      where: { id: order.id },
      data: { status: "CANCELED", paymentStatus: "FAILED" }
    });

    for (const it of params.items) {
      await tx.productVariant.update({ where: { id: it.variantId }, data: { stockQty: { increment: it.quantity } } });
      await tx.inventoryMovement.create({
        data: {
          variantId: it.variantId,
          delta: it.quantity,
          reason: "ORDER_CANCELED",
          orderId: order.id,
          note: `Compensação automática (${params.orderNumber}): ${params.reason}`.slice(0, 300)
        }
      });
    }

    await tx.cart.update({ where: { id: params.cartId }, data: { status: "OPEN" } });
  });
}
