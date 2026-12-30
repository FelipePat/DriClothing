import { describe, expect, it, vi } from "vitest";
import { createOrderWithPayment, compensateFailedPayment, CheckoutError } from "@/modules/checkout/create-order";

function makeCart() {
  return {
    id: "cart1",
    sessionToken: "tok1",
    status: "OPEN",
    items: [
      {
        quantity: 2,
        variantId: "v1",
        variant: {
          id: "v1",
          priceCents: 10000,
          stockQty: 5,
          active: true,
          size: "M",
          sku: "SKU1",
          color: "PRETO",
          weightGrams: 300,
          product: { status: "ACTIVE", name: "Camiseta", images: [{ url: "/img.jpg" }] }
        }
      }
    ]
  };
}

function makePrisma(cart: any) {
  const state = {
    cartStatus: "OPEN",
    orderStatus: "PENDING_PAYMENT",
    paymentStatus: "PENDING",
    stock: 5,
    inventoryMovements: [] as any[],
    paymentTxCreated: [] as any[]
  };

  const prisma: any = {
    cart: {
      findUnique: vi.fn(async () => cart),
      update: vi.fn(async ({ data }: any) => { if (data.status) state.cartStatus = data.status; return { ...cart, status: state.cartStatus }; })
    },
    order: {
      findUnique: vi.fn(async () => ({ id: "order1", status: state.orderStatus })),
      update: vi.fn(async ({ data }: any) => {
        if (data.status) state.orderStatus = data.status;
        if (data.paymentStatus) state.paymentStatus = data.paymentStatus;
        return { id: "order1", ...data };
      })
    },
    paymentTransaction: {
      create: vi.fn(async ({ data }: any) => { state.paymentTxCreated.push(data); return data; })
    },
    productVariant: {
      update: vi.fn(async ({ data }: any) => {
        if (data.stockQty?.increment) state.stock += data.stockQty.increment;
        if (data.stockQty?.decrement) state.stock -= data.stockQty.decrement;
        return { id: "v1", stockQty: state.stock };
      })
    },
    $transaction: vi.fn(async (fn: any) => fn({
      productVariant: {
        findUnique: vi.fn(async () => ({ id: "v1", priceCents: 10000, stockQty: state.stock, active: true, product: { status: "ACTIVE", name: "Camiseta" } })),
        updateMany: vi.fn(async ({ where }: any) => {
          if (where.stockQty?.gte !== undefined && state.stock < where.stockQty.gte) return { count: 0 };
          // decrement applied by caller semantics
          const dec = 2;
          state.stock -= dec;
          return { count: 1 };
        }),
        update: vi.fn(async ({ data }: any) => {
          if (data.stockQty?.increment) state.stock += data.stockQty.increment;
          return { id: "v1", stockQty: state.stock };
        })
      },
      order: {
        create: vi.fn(async () => ({ id: "order1", number: "DRIL-TEST-1" })),
        findUnique: vi.fn(async () => ({ id: "order1", status: state.orderStatus })),
        update: vi.fn(async ({ data }: any) => { if (data.status) state.orderStatus = data.status; if (data.paymentStatus) state.paymentStatus = data.paymentStatus; return { id: "order1" }; })
      },
      inventoryMovement: {
        create: vi.fn(async ({ data }: any) => { state.inventoryMovements.push(data); return data; })
      },
      cart: {
        update: vi.fn(async ({ data }: any) => { if (data.status) state.cartStatus = data.status; return {}; })
      },
      paymentTransaction: {
        create: vi.fn(async ({ data }: any) => { state.paymentTxCreated.push(data); return data; })
      }
    }))
  };

  return { prisma, state };
}

const input: any = {
  fullName: "Felipe Teste",
  email: "f@t.com",
  phone: "41999999999",
  document: null,
  cep: "80000000",
  street: "Rua A",
  number: "10",
  complement: null,
  district: "Centro",
  city: "Curitiba",
  state: "PR",
  shippingMethod: "MOTOBOY",
  shippingRuleId: "motoboy-z1",
  paymentMethod: "PIX"
};

const quoteShipping = async () => ({
  valid: true,
  options: [{ id: "motoboy-z1", method: "MOTOBOY", available: true, priceCents: 1500, zone: "Z1", etaDays: 1 }]
});

describe("createOrderWithPayment compensação (A-02)", () => {
  it("quando provider lança erro, compensa estoque e cancela pedido e mantém carrinho OPEN", async () => {
    const cart = makeCart();
    const { prisma, state } = makePrisma(cart);
    const provider = { createPayment: vi.fn(async () => { throw new Error("gateway down"); }) };

    await expect(createOrderWithPayment({
      deps: { prisma, provider, providerName: "MERCADOPAGO", baseUrl: "http://localhost:3000", quoteShipping: quoteShipping as any },
      cartToken: "tok1",
      input
    })).rejects.toBeInstanceOf(CheckoutError);

    // Estoque voltou (5 inicial - 2 reserva + 2 compensação)
    expect(state.stock).toBe(5);
    expect(state.cartStatus).toBe("OPEN");
    expect(state.orderStatus).toBe("CANCELED");
    expect(state.paymentStatus).toBe("FAILED");
    expect(state.inventoryMovements.some((m: any) => m.reason === "ORDER_RESERVED")).toBe(true);
    expect(state.inventoryMovements.some((m: any) => m.reason === "ORDER_CANCELED")).toBe(true);
  });

  it("quando provider retorna FAILED, compensa e não converte carrinho", async () => {
    const cart = makeCart();
    const { prisma, state } = makePrisma(cart);
    const provider = { createPayment: vi.fn(async () => ({ provider: "MERCADOPAGO" as const, providerPaymentId: "pref_1", status: "FAILED" as const, raw: { error: "bad" } })) };

    await expect(createOrderWithPayment({
      deps: { prisma, provider, providerName: "MERCADOPAGO", baseUrl: "http://localhost:3000", quoteShipping: quoteShipping as any },
      cartToken: "tok1",
      input
    })).rejects.toBeInstanceOf(CheckoutError);

    expect(state.stock).toBe(5);
    expect(state.cartStatus).toBe("OPEN");
    expect(state.orderStatus).toBe("CANCELED");
  });

  it("em sucesso, converte carrinho e não compensa", async () => {
    const cart = makeCart();
    const { prisma, state } = makePrisma(cart);
    const provider = { createPayment: vi.fn(async () => ({ provider: "MOCK" as const, providerPaymentId: "mock_1", status: "PENDING" as const, checkoutUrl: "http://localhost:3000/pedido/DRIL-TEST-1/retorno" })) };

    const res = await createOrderWithPayment({
      deps: { prisma, provider, providerName: "MOCK", baseUrl: "http://localhost:3000", quoteShipping: quoteShipping as any },
      cartToken: "tok1",
      input
    });

    expect(res.orderNumber).toMatch(/^DRIL-\d{8}-[A-Z0-9]+$/);
    expect(state.cartStatus).toBe("CONVERTED");
    expect(state.orderStatus).toBe("PENDING_PAYMENT");
    // estoque ficou decrementado pela reserva (5-2)
    expect(state.stock).toBe(3);
  });
});

describe("compensateFailedPayment", () => {
  it("não recompensa pedido que não está PENDING_PAYMENT", async () => {
    const cart = makeCart();
    const { prisma, state } = makePrisma(cart);
    state.orderStatus = "PAID";
    await compensateFailedPayment(prisma, { orderId: "order1", orderNumber: "DRIL-1", cartId: "cart1", items: [{ variantId: "v1", quantity: 2 }], reason: "x" });
    // estoque não alterado pela compensação
    expect(state.stock).toBe(5);
    expect(state.cartStatus).toBe("OPEN");
  });
});
