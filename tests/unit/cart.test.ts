import { describe, expect, it } from "vitest";
import { validateCartLine, clampQuantity, cartSubtotal } from "@/modules/cart/cart";

describe("cart", () => {
  it("valida linha ok", () => {
    const issue = validateCartLine({
      variantId: "v1",
      quantity: 2,
      unitPriceCents: 18990,
      stockQty: 5,
      active: true,
      productStatus: "ACTIVE"
    });
    expect(issue).toBeNull();
  });

  it("bloqueia produto inativo", () => {
    const issue = validateCartLine({
      variantId: "v1",
      quantity: 1,
      unitPriceCents: 18990,
      stockQty: 5,
      active: false,
      productStatus: "ACTIVE"
    });
    expect(issue?.code).toBe("INACTIVE");
  });

  it("bloqueia produto não ACTIVE", () => {
    const issue = validateCartLine({
      variantId: "v1",
      quantity: 1,
      unitPriceCents: 18990,
      stockQty: 5,
      active: true,
      productStatus: "DRAFT"
    });
    expect(issue?.code).toBe("INACTIVE");
  });

  it("bloqueia sem estoque", () => {
    const issue = validateCartLine({
      variantId: "v1",
      quantity: 1,
      unitPriceCents: 18990,
      stockQty: 0,
      active: true,
      productStatus: "ACTIVE"
    });
    expect(issue?.code).toBe("OUT_OF_STOCK");
  });

  it("bloqueia quantidade acima do estoque", () => {
    const issue = validateCartLine({
      variantId: "v1",
      quantity: 3,
      unitPriceCents: 18990,
      stockQty: 2,
      active: true,
      productStatus: "ACTIVE"
    });
    expect(issue?.code).toBe("INSUFFICIENT_STOCK");
  });

  it("bloqueia quantidade inválida", () => {
    const issue = validateCartLine({
      variantId: "v1",
      quantity: 0,
      unitPriceCents: 18990,
      stockQty: 2,
      active: true,
      productStatus: "ACTIVE"
    });
    expect(issue?.code).toBe("INVALID_QTY");
  });

  it("clampQuantity limita ao estoque", () => {
    expect(clampQuantity(10, 3)).toBe(3);
    expect(clampQuantity(0, 3)).toBe(1);
    expect(clampQuantity(2.9, 5)).toBe(2);
  });

  it("cartSubtotal soma centavos", () => {
    expect(
      cartSubtotal([
        { unitPriceCents: 18990, quantity: 2 },
        { unitPriceCents: 5000, quantity: 1 }
      ])
    ).toBe(42980);
  });
});
