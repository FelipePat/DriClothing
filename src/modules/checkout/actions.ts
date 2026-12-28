"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { checkoutSchema } from "./schemas";
import { validateCartLine } from "@/modules/cart/cart";
import { calcSubtotal, calcTotal, generateOrderNumber } from "@/lib/order-utils";
import { quoteShipping } from "@/modules/shipping/quote";
import { getPaymentProvider, getPaymentProviderName } from "@/modules/integrations/payments/mercadopago";

export type CheckoutState = { ok: boolean; message: string; orderNumber?: string };

function fail(message: string): CheckoutState {
  return { ok: false, message };
}

export async function createOrderAction(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const raw = {
    fullName: String(formData.get("fullName") || ""),
    email: String(formData.get("email") || ""),
    phone: String(formData.get("phone") || ""),
    document: String(formData.get("document") || "") || null,
    cep: String(formData.get("cep") || ""),
    street: String(formData.get("street") || ""),
    number: String(formData.get("number") || ""),
    complement: String(formData.get("complement") || "") || null,
    district: String(formData.get("district") || ""),
    city: String(formData.get("city") || ""),
    state: String(formData.get("state") || ""),
    shippingMethod: String(formData.get("shippingMethod") || ""),
    shippingRuleId: String(formData.get("shippingRuleId") || ""),
    paymentMethod: (String(formData.get("paymentMethod") || "PIX") as "PIX" | "CARD")
  };

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message || "Dados inválidos.");
  }
  const input = parsed.data;

  try {
    const jar = cookies();
    const token = jar.get("dril_cart_token")?.value;
    if (!token) return fail("Carrinho não encontrado. Adicione itens antes de finalizar.");

    const cart = await prisma.cart.findUnique({
      where: { sessionToken: token },
      include: {
        items: {
          include: {
            variant: { include: { product: { include: { images: { orderBy: { position: "asc" }, take: 1 } } } } }
          }
        }
      }
    });

    if (!cart || cart.status !== "OPEN" || cart.items.length === 0) {
      return fail("Seu carrinho está vazio.");
    }

    // Revalida estoque/preço no servidor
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
        return fail(`${p.name} (${v.size}): ${issue.message}`);
      }
    }

    const subtotalCents = calcSubtotal(cart.items.map((it) => ({ unitPriceCents: it.variant.priceCents, quantity: it.quantity })));

    // Recalcula frete no servidor (não confia no cliente)
    const shippingQuote = await quoteShipping({ cep: input.cep, weightGrams: cart.items.reduce((s, it) => s + (it.variant.weightGrams ?? 300) * it.quantity, 0), declaredValueCents: subtotalCents });
    if (!shippingQuote.valid) return fail(shippingQuote.message || "CEP inválido.");

    const selected = shippingQuote.options.find((o) => o.id === input.shippingRuleId && o.method === input.shippingMethod);
    if (!selected) {
      return fail("Opção de frete inválida. Recalcule o frete.");
    }
    if (!selected.available || selected.priceCents === null) {
      return fail(selected.reason || "Frete indisponível para esta opção. Selecione outra opção.");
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
    const paymentProviderName = getPaymentProviderName();

    const order = await prisma.$transaction(async (tx) => {
      // Revalida e decrementa estoque atomicamente (condicional para evitar oversell)
      for (const it of cart.items) {
        const fresh = await tx.productVariant.findUnique({
          where: { id: it.variantId },
          include: { product: { select: { status: true, name: true } } }
        });
        if (!fresh) throw new Error(`Variante não encontrada: ${it.variantId}`);
        const issue = validateCartLine({
          variantId: fresh.id,
          quantity: it.quantity,
          unitPriceCents: fresh.priceCents,
          stockQty: fresh.stockQty,
          active: fresh.active,
          productStatus: fresh.product.status
        });
        if (issue) throw new Error(`${fresh.product.name} (${fresh.size}): ${issue.message}`);

        const updated = await tx.productVariant.updateMany({
          where: { id: fresh.id, stockQty: { gte: it.quantity }, active: true },
          data: { stockQty: { decrement: it.quantity } }
        });
        if (updated.count !== 1) {
          throw new Error(`${fresh.product.name} (${fresh.size}): estoque insuficiente no momento da confirmação.`);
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
          paymentProvider: paymentProviderName,
          paymentMethod: input.paymentMethod,
          addressSnapshot: addressSnapshot as any,
          items: {
            create: cart.items.map((it) => ({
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

      await tx.cart.update({
        where: { id: cart.id },
        data: { status: "CONVERTED" }
      });

      return created;
    });

    // Pagamento (fora da transação DB; falha não deve "desfazer" pedido sem registro - mas aqui é MVP)
    const baseUrl = process.env.APP_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";
    const provider = getPaymentProvider();
    const payment = await provider.createPayment({
      orderId: order.id,
      orderNumber: order.number,
      amountCents: totalCents,
      description: `DRIL - Pedido ${order.number}`,
      payer: { name: input.fullName, email: input.email, phone: input.phone },
      method: input.paymentMethod,
      notificationUrl: `${baseUrl}/api/webhooks/mercadopago`,
      backUrl: `${baseUrl}/pedido/${order.number}/retorno`
    });

    await prisma.paymentTransaction.create({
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

    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentReference: payment.providerPaymentId,
        paymentMethod: input.paymentMethod
      }
    });

    // Limpa cookie de carrinho (carrinho já está CONVERTED)
    jar.set("dril_cart_token", "", { path: "/", maxAge: 0 });

    if (payment.checkoutUrl) {
      // Redireciona para MP checkout ou para retorno mock
      redirect(payment.checkoutUrl);
    }

    redirect(`/pedido/${order.number}?created=1`);
  } catch (e: unknown) {
    if (isRedirect(e)) throw e;
    const msg = e instanceof Error ? e.message : "Erro ao criar pedido.";
    return fail(msg);
  }
}

function isRedirect(e: unknown): boolean {
  return typeof e === "object" && e !== null && "digest" in e && typeof (e as { digest?: unknown }).digest === "string" && String((e as { digest?: string }).digest).startsWith("NEXT_REDIRECT");
}
