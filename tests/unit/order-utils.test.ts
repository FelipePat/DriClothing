import { describe, expect, it } from "vitest";
import { calcLineTotal, calcSubtotal, calcTotal, generateOrderNumber, normalizeCep, isValidCep } from "@/lib/order-utils";
import { canTransitionOrderStatus, mapPaymentStatusToOrderStatus } from "@/modules/orders/service";

describe("order-utils", () => {
  it("calcula total de linha e subtotal em centavos", () => {
    expect(calcLineTotal(18990, 2)).toBe(37980);
    expect(calcSubtotal([
      { unitPriceCents: 18990, quantity: 2 },
      { unitPriceCents: 5000, quantity: 1 }
    ])).toBe(42980);
  });

  it("calcula total com frete e desconto sem ficar negativo", () => {
    expect(calcTotal(10000, 1500, 0)).toBe(11500);
    expect(calcTotal(10000, 1500, 2000)).toBe(9500);
    expect(calcTotal(1000, 0, 5000)).toBe(0);
  });

  it("gera número de pedido legível e único por chamada", () => {
    const a = generateOrderNumber();
    const b = generateOrderNumber();
    expect(a).toMatch(/^DRIL-\d{8}-[A-Z0-9]+$/);
    expect(b).toMatch(/^DRIL-\d{8}-[A-Z0-9]+$/);
    expect(a).not.toBe(b);
  });

  it("normaliza e valida CEP", () => {
    expect(normalizeCep("80030-000")).toBe("80030000");
    expect(isValidCep("80030-000")).toBe(true);
    expect(isValidCep("123")).toBe(false);
  });
});

describe("order status transitions", () => {
  it("permite transições válidas", () => {
    expect(canTransitionOrderStatus("PENDING_PAYMENT", "PAID")).toBe(true);
    expect(canTransitionOrderStatus("PAID", "PROCESSING")).toBe(true);
    expect(canTransitionOrderStatus("PROCESSING", "SHIPPED")).toBe(true);
    expect(canTransitionOrderStatus("SHIPPED", "DELIVERED")).toBe(true);
  });

  it("rejeita transições inválidas", () => {
    expect(canTransitionOrderStatus("DELIVERED", "PENDING_PAYMENT")).toBe(false);
    expect(canTransitionOrderStatus("CANCELED", "PAID")).toBe(false);
    expect(canTransitionOrderStatus("PENDING_PAYMENT", "DELIVERED")).toBe(false);
  });

  it("mapeia status de pagamento para status de pedido", () => {
    expect(mapPaymentStatusToOrderStatus("PAID")).toBe("PAID");
    expect(mapPaymentStatusToOrderStatus("FAILED")).toBe("CANCELED");
    expect(mapPaymentStatusToOrderStatus("PENDING")).toBeNull();
  });
});
