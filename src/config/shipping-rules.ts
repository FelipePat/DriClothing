export type ShippingMethod = "MOTOBOY" | "CORREIOS";

export type ShippingRule = {
  id: string;
  method: ShippingMethod;
  zone: "Z1" | "Z2" | "Z3" | "BR";
  label: string;
  priceCents: number;
  etaDays?: number;
  cepRanges?: Array<{ from: string; to: string }>; // apenas para motoboy
  notes?: string;
};

// Regras MVP provisórias (confirmadas pelo dono em 2026-12-28).
// Motoboy: sede Centro Cívico. Cobertura RM por CEP/bairro a detalhar (P1).
// Correios/Sedex: cotação via Melhor Envio quando integrado; fallback manual/tabela.
export const DEFAULT_SHIPPING_RULES: ShippingRule[] = [
  {
    id: "motoboy-z1",
    method: "MOTOBOY",
    zone: "Z1",
    label: "Motoboy Z1 - Centro / Centro Cívico",
    priceCents: 1500,
    etaDays: 0,
    notes: "Mesmo dia/combinar. Z1 provisória."
  },
  {
    id: "motoboy-z2",
    method: "MOTOBOY",
    zone: "Z2",
    label: "Motoboy Z2 - Curitiba urbana",
    priceCents: 2000,
    etaDays: 1,
    notes: "Curitiba urbana. Cobertura por CEP a detalhar."
  },
  {
    id: "motoboy-z3",
    method: "MOTOBOY",
    zone: "Z3",
    label: "Motoboy Z3 - Região Metropolitana",
    priceCents: 2800,
    etaDays: 2,
    notes: "RM de Curitiba. Cobertura por CEP/bairro a detalhar (P1)."
  },
  {
    id: "correios-sedex",
    method: "CORREIOS",
    zone: "BR",
    label: "Correios/Sedex (Melhor Envio)",
    priceCents: 0,
    notes: "Preço/prazo calculados por cotação no checkout (E3/E4). Valor 0 = a cotar."
  }
];

export function normalizeCep(cep: string): string {
  return cep.replace(/\D/g, "").slice(0, 8);
}

export function isValidCep(cep: string): boolean {
  return /^\d{8}$/.test(normalizeCep(cep));
}
