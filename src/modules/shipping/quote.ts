import {
  DEFAULT_SHIPPING_RULES,
  isValidCep,
  normalizeCep,
  type ShippingRule
} from "@/config/shipping-rules";

export type ShippingQuoteOption = {
  id: string;
  method: "MOTOBOY" | "CORREIOS";
  zone: string;
  label: string;
  /** Preço em centavos. null = cotação a confirmar (não inventado). */
  priceCents: number | null;
  etaDays?: number;
  quoted: boolean;
  available: boolean;
  reason?: string;
  notes?: string;
};

export type ShippingQuoteResult = {
  cep: string;
  valid: boolean;
  options: ShippingQuoteOption[];
  message?: string;
};

export interface ShippingQuoteProvider {
  name: string;
  quote(input: { cep: string; rules: ShippingRule[] }): Promise<ShippingQuoteOption[]> | ShippingQuoteOption[];
}

/** Adapter stub Melhor Envio/Correios: sem token = cotação a confirmar (sem valor inventado). */
export class MelhorEnvioStubProvider implements ShippingQuoteProvider {
  name = "melhor-envio-stub";
  quote({ rules }: { cep: string; rules: ShippingRule[] }): ShippingQuoteOption[] {
    const rule = rules.find((r) => r.method === "CORREIOS");
    if (!rule) return [];
    return [
      {
        id: rule.id,
        method: "CORREIOS",
        zone: rule.zone,
        label: rule.label,
        priceCents: null,
        etaDays: undefined,
        quoted: false,
        available: true,
        reason: "Cotação a confirmar (integração Melhor Envio pendente de token/configuração).",
        notes: rule.notes
      }
    ];
  }
}

/** Regras locais motoboy por faixa de CEP configurada. */
export class MotoboyLocalProvider implements ShippingQuoteProvider {
  name = "motoboy-local";
  quote({ cep, rules }: { cep: string; rules: ShippingRule[] }): ShippingQuoteOption[] {
    const normalized = normalizeCep(cep);
    const motoboyRules = rules.filter((r) => r.method === "MOTOBOY");
    const matches = motoboyRules.filter((r) =>
      (r.cepRanges ?? []).some((range) => normalized >= range.from && normalized <= range.to)
    );

    if (matches.length === 0) {
      return [
        {
          id: "motoboy-indisponivel",
          method: "MOTOBOY",
          zone: "-",
          label: "Motoboy (Curitiba/RM)",
          priceCents: null,
          quoted: false,
          available: false,
          reason:
            "CEP fora das faixas de motoboy configuradas (cobertura RM provisória). Você pode escolher Correios/Sedex."
        }
      ];
    }

    return matches.map((r) => ({
      id: r.id,
      method: "MOTOBOY" as const,
      zone: r.zone,
      label: r.label,
      priceCents: r.priceCents,
      etaDays: r.etaDays,
      quoted: true,
      available: true,
      notes: r.notes
    }));
  }
}

export function quoteShippingByCep(
  cepInput: string,
  rules: ShippingRule[] = DEFAULT_SHIPPING_RULES
): ShippingQuoteResult {
  const cep = normalizeCep(cepInput);
  if (!isValidCep(cep)) {
    return {
      cep,
      valid: false,
      options: [],
      message: "CEP inválido. Informe 8 dígitos (ex.: 80030-000)."
    };
  }

  const motoboy = new MotoboyLocalProvider().quote({ cep, rules });
  const correios = new MelhorEnvioStubProvider().quote({ cep, rules });
  const options = [...motoboy, ...correios];

  const hasAvailable = options.some((o) => o.available);
  return {
    cep,
    valid: true,
    options,
    message: hasAvailable
      ? undefined
      : "Nenhuma opção de frete disponível para este CEP. Revise o CEP ou entre em contato."
  };
}
