export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).toUpperCase().slice(2, 8);
  return `DRIL-${y}${m}${d}-${rand}`;
}

export function normalizeCep(cep: string): string {
  return cep.replace(/\D/g, "").slice(0, 8);
}

export function isValidCep(cep: string): boolean {
  return /^\d{8}$/.test(normalizeCep(cep));
}

export function calcLineTotal(unitPriceCents: number, quantity: number): number {
  return unitPriceCents * quantity;
}

export function calcSubtotal(items: Array<{ unitPriceCents: number; quantity: number }>): number {
  return items.reduce((sum, it) => sum + calcLineTotal(it.unitPriceCents, it.quantity), 0);
}

export function calcTotal(subtotalCents: number, shippingCents: number, discountCents = 0): number {
  return Math.max(0, subtotalCents + shippingCents - discountCents);
}
