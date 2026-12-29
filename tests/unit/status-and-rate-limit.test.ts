import { describe, expect, it } from "vitest";
import {
  canTransitionOrderStatus,
  canTransitionShippingStatus,
  allowedOrderTransitions,
  allowedShippingTransitions
} from "@/modules/orders/service";
import { rateLimit } from "@/lib/rate-limit";

describe("order/shipping status transitions (admin)", () => {
  it("lista transições permitidas de pedido", () => {
    expect(allowedOrderTransitions("PENDING_PAYMENT")).toEqual(["PAID", "CANCELED"]);
    expect(allowedOrderTransitions("PAID")).toContain("PROCESSING");
    expect(allowedOrderTransitions("DELIVERED")).toEqual(["REFUNDED"]);
    expect(allowedOrderTransitions("CANCELED")).toEqual([]);
  });

  it("valida transições de fulfillment", () => {
    expect(canTransitionShippingStatus("PENDING", "READY")).toBe(true);
    expect(canTransitionShippingStatus("READY", "SHIPPED")).toBe(true);
    expect(canTransitionShippingStatus("SHIPPED", "DELIVERED")).toBe(true);
    expect(canTransitionShippingStatus("PENDING", "DELIVERED")).toBe(false);
    expect(canTransitionShippingStatus("DELIVERED", "PENDING")).toBe(false);
  });

  it("lista transições permitidas de fulfillment", () => {
    expect(allowedShippingTransitions("PENDING")).toEqual(["READY"]);
    expect(allowedShippingTransitions("RETURNED")).toEqual([]);
  });

  it("bloqueia transição manual para PAID quando usada fora do fluxo (regra de domínio)", () => {
    // transição de status em si existe, mas a action exige paymentStatus=PAID (coberto por regra de action)
    expect(canTransitionOrderStatus("PENDING_PAYMENT", "PAID")).toBe(true);
    expect(canTransitionOrderStatus("PENDING_PAYMENT", "PROCESSING")).toBe(false);
  });
});

describe("rateLimit (best-effort)", () => {
  it("permite até o limite e depois bloqueia", () => {
    const key = `test:${Date.now()}:${Math.random()}`;
    const a = rateLimit(key, 2, 60_000);
    const b = rateLimit(key, 2, 60_000);
    const c = rateLimit(key, 2, 60_000);
    expect(a.ok).toBe(true);
    expect(b.ok).toBe(true);
    expect(c.ok).toBe(false);
    expect(c.remaining).toBe(0);
  });
});
