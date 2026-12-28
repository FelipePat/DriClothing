export type CartLineInput = {
  variantId: string;
  quantity: number;
  unitPriceCents: number;
  stockQty: number;
  active: boolean;
  productStatus: "DRAFT" | "ACTIVE" | "ARCHIVED";
};

export type CartValidationIssue = {
  variantId: string;
  code: "INACTIVE" | "OUT_OF_STOCK" | "INSUFFICIENT_STOCK" | "INVALID_QTY";
  message: string;
};

export function validateCartLine(line: CartLineInput): CartValidationIssue | null {
  if (!Number.isInteger(line.quantity) || line.quantity < 1) {
    return { variantId: line.variantId, code: "INVALID_QTY", message: "Quantidade inválida." };
  }
  if (!line.active || line.productStatus !== "ACTIVE") {
    return { variantId: line.variantId, code: "INACTIVE", message: "Produto indisponível." };
  }
  if (line.stockQty < 1) {
    return { variantId: line.variantId, code: "OUT_OF_STOCK", message: "Produto sem estoque." };
  }
  if (line.quantity > line.stockQty) {
    return {
      variantId: line.variantId,
      code: "INSUFFICIENT_STOCK",
      message: `Estoque insuficiente (disponível: ${line.stockQty}).`
    };
  }
  return null;
}

export function clampQuantity(qty: number, stockQty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(Math.floor(qty), Math.max(1, stockQty)));
}

export function cartSubtotal(lines: Array<{ unitPriceCents: number; quantity: number }>): number {
  return lines.reduce((sum, l) => sum + l.unitPriceCents * l.quantity, 0);
}
