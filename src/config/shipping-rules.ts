export type ShippingMethod = "MOTOBOY" | "CORREIOS";

export type ShippingZone = "Z1" | "Z2" | "Z3" | "BR";

export type ShippingRule = {
  id: string;
  method: ShippingMethod;
  zone: ShippingZone;
  label: string;
  priceCents: number;
  etaDays?: number;
  /** Faixas de CEP (somente dígitos) atendidas pela regra. Vazio = não determina por CEP. */
  cepRanges?: Array<{ from: string; to: string }>;
  notes?: string;
};

// Regras MVP (valores confirmados pelo dono em 2026-12-28).
// Motoboy: sede Centro Cívico. Faixas de CEP PROVISÓRIAS (mecanismo configurável;
// cobertura fina por bairro/CEP da RM ainda a detalhar - P1).
// Correios/Sedex: cotação via Melhor Envio quando integrado; sem valor inventado.
export const DEFAULT_SHIPPING_RULES: ShippingRule[] = [
  {
    id: "motoboy-z1",
    method: "MOTOBOY",
    zone: "Z1",
    label: "Motoboy Z1 - Centro / Centro Cívico",
    priceCents: 1500,
    etaDays: 0,
    cepRanges: [{ from: "80000000", to: "80599999" }],
    notes: "Mesmo dia/combinar. Faixa CEP provisória (Centro/Centro Cívico)."
  },
  {
    id: "motoboy-z2",
    method: "MOTOBOY",
    zone: "Z2",
    label: "Motoboy Z2 - Curitiba urbana",
    priceCents: 2000,
    etaDays: 1,
    cepRanges: [{ from: "80600000", to: "82999999" }],
    notes: "Curitiba urbana. Faixa CEP provisória; ajustar por bairro quando definido (P1)."
  },
  {
    id: "motoboy-z3",
    method: "MOTOBOY",
    zone: "Z3",
    label: "Motoboy Z3 - Região Metropolitana",
    priceCents: 2800,
    etaDays: 2,
    cepRanges: [{ from: "83000000", to: "87999999" }],
    notes: "RM de Curitiba. Faixa CEP provisória (ampla); confirmar cobertura/bairros (P1)."
  },
  {
    id: "correios-sedex",
    method: "CORREIOS",
    zone: "BR",
    label: "Correios / Sedex (Melhor Envio)",
    priceCents: 0,
    notes: "Cotação a confirmar no checkout (integração Melhor Envio). Cliente pode escolher mesmo em Curitiba."
  }
];

export function normalizeCep(cep: string): string {
  return cep.replace(/\D/g, "").slice(0, 8);
}

export function isValidCep(cep: string): boolean {
  return /^\d{8}$/.test(normalizeCep(cep));
}

export function cepInRange(cep: string, from: string, to: string): boolean {
  const n = normalizeCep(cep);
  return n >= from && n <= to;
}
