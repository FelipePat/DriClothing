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
  /** identificador da cotação no provedor (ex.: serviço Melhor Envio) */
  serviceId?: string;
};

export type ShippingQuoteResult = {
  cep: string;
  valid: boolean;
  options: ShippingQuoteOption[];
  message?: string;
};

export type ShippingQuoteInput = {
  cep: string;
  rules?: ShippingRule[];
  /** Peso total em gramas (para cotação Correios). Default: 500g. */
  weightGrams?: number;
  /** Valor declarado em centavos (opcional). */
  declaredValueCents?: number;
};

export interface ShippingQuoteProvider {
  name: string;
  quote(input: { cep: string; rules: ShippingRule[]; weightGrams: number; declaredValueCents?: number }): Promise<ShippingQuoteOption[]> | ShippingQuoteOption[];
}

/** Adapter stub Melhor Envio/Correios: sem token = cotação a confirmar (sem valor inventado). */
export class MelhorEnvioStubProvider implements ShippingQuoteProvider {
  name = "melhor-envio-stub";
  quote({ rules }: { cep: string; rules: ShippingRule[]; weightGrams?: number; declaredValueCents?: number }): ShippingQuoteOption[] {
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

/**
 * Adapter Melhor Envio (API v2). Só é usado quando MELHOR_ENVIO_TOKEN existe.
 * Não inventa cotação: em erro/sem retorno, devolve opção indisponível com motivo.
 */
export class MelhorEnvioApiProvider implements ShippingQuoteProvider {
  name = "melhor-envio";
  constructor(private token: string, private originCep: string, private sandbox: boolean) {}

  async quote({ cep, weightGrams, declaredValueCents }: { cep: string; rules: ShippingRule[]; weightGrams: number; declaredValueCents?: number }): Promise<ShippingQuoteOption[]> {
    const base = this.sandbox ? "https://sandbox.melhorenvio.com.br" : "https://melhorenvio.com.br";
    const grams = Math.max(1, Math.floor(weightGrams || 500));
    // Pacote simplificado (camiseta). Dimensões mínimas Correios.
    const pkg = {
      weight: grams / 1000, // kg
      width: 16,
      height: 4,
      length: 24
    };
    const body = {
      from: { postal_code: normalizeCep(this.originCep) },
      to: { postal_code: normalizeCep(cep) },
      package: pkg,
      options: {
        own_hand: false,
        receipt: false,
        insurance_value: declaredValueCents ? declaredValueCents / 100 : 0
      },
      services: "1,2,18" // PAC, SEDEX, Jadlog .Package (comuns) - API filtra disponíveis
    };

    try {
      const res = await fetch(`${base}/api/v2/me/shipment/calculate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${this.token}`,
          "User-Agent": "DRIL Clothing (contato@dril.local)"
        },
        body: JSON.stringify(body)
      });
      const data = (await res.json().catch(() => null)) as any;
      if (!res.ok || !Array.isArray(data)) {
        return [{
          id: "correios-melhor-envio-erro",
          method: "CORREIOS",
          zone: "BR",
          label: "Correios (Melhor Envio)",
          priceCents: null,
          quoted: false,
          available: false,
          reason: "Não foi possível cotar no Melhor Envio agora. Tente novamente ou escolha motoboy (se disponível)."
        }];
      }

      const options: ShippingQuoteOption[] = data
        .filter((s: any) => s && !s.error && s.price)
        .map((s: any) => {
          const price = Math.round(Number(String(s.price).replace(",", ".")) * 100);
          const eta = s.delivery_time ?? s.custom_delivery_time;
          return {
            id: `me-${s.id}`,
            method: "CORREIOS" as const,
            zone: "BR",
            label: `${s.company?.name ? s.company.name + " " : ""}${s.name || "Correios"}`.trim(),
            priceCents: Number.isFinite(price) ? price : null,
            etaDays: typeof eta === "number" ? eta : undefined,
            quoted: Number.isFinite(price),
            available: Number.isFinite(price),
            serviceId: String(s.id),
            notes: "Cotação Melhor Envio."
          };
        });

      if (options.length === 0) {
        return [{
          id: "correios-melhor-envio-indisponivel",
          method: "CORREIOS",
          zone: "BR",
          label: "Correios (Melhor Envio)",
          priceCents: null,
          quoted: false,
          available: false,
          reason: "Nenhum serviço de Correios disponível para este CEP/pacote."
        }];
      }
      return options;
    } catch {
      return [{
        id: "correios-melhor-envio-erro",
        method: "CORREIOS",
        zone: "BR",
        label: "Correios (Melhor Envio)",
        priceCents: null,
        quoted: false,
        available: false,
        reason: "Falha ao consultar cotação (Melhor Envio). Tente novamente."
      }];
    }
  }
}

/** Regras locais motoboy por faixa de CEP configurada. */
export class MotoboyLocalProvider implements ShippingQuoteProvider {
  name = "motoboy-local";
  quote({ cep, rules }: { cep: string; rules: ShippingRule[]; weightGrams?: number; declaredValueCents?: number }): ShippingQuoteOption[] {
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

function getCorreiosProvider(): ShippingQuoteProvider {
  const token = process.env.MELHOR_ENVIO_TOKEN;
  const origin = process.env.MELHOR_ENVIO_ORIGIN_CEP || process.env.SHIPPING_ORIGIN_CEP || "80030000";
  const sandbox = (process.env.MELHOR_ENVIO_ENV || "sandbox") !== "production";
  if (token) return new MelhorEnvioApiProvider(token, origin, sandbox);
  return new MelhorEnvioStubProvider();
}

export async function quoteShipping(input: ShippingQuoteInput): Promise<ShippingQuoteResult> {
  const cep = normalizeCep(input.cep);
  const rules = input.rules ?? DEFAULT_SHIPPING_RULES;
  const weightGrams = input.weightGrams ?? 500;
  if (!isValidCep(cep)) {
    return {
      cep,
      valid: false,
      options: [],
      message: "CEP inválido. Informe 8 dígitos (ex.: 80030-000)."
    };
  }

  const motoboy = await new MotoboyLocalProvider().quote({ cep, rules, weightGrams, declaredValueCents: input.declaredValueCents });
  const correios = await getCorreiosProvider().quote({ cep, rules, weightGrams, declaredValueCents: input.declaredValueCents });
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

/** Compat: versão síncrona usada por testes e pelo cálculo local (motoboy + stub correios). */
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

  const motoboy = new MotoboyLocalProvider().quote({ cep, rules, weightGrams: 500 }) as ShippingQuoteOption[];
  const correios = new MelhorEnvioStubProvider().quote({ cep, rules, weightGrams: 500 }) as ShippingQuoteOption[];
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
