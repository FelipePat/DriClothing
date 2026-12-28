"use client";

import { useState, useTransition } from "react";
import { quoteShippingAction } from "@/modules/shipping/actions";
import type { ShippingQuoteResult } from "@/modules/shipping/quote";
import { formatBRL } from "@/lib/utils";

export function ShippingCalculator() {
  const [cep, setCep] = useState("");
  const [result, setResult] = useState<ShippingQuoteResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await quoteShippingAction(cep);
      setResult(res);
    });
  }

  return (
    <div className="border border-concrete-200 bg-paper-100 p-4">
      <p className="label-meta mb-3">Calcular frete</p>
      <form onSubmit={onSubmit} className="flex gap-2">
        <label htmlFor="cep" className="sr-only">CEP</label>
        <input
          id="cep"
          name="cep"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="00000-000"
          value={cep}
          onChange={(e) => setCep(e.target.value)}
          className="input-field flex-1"
          maxLength={9}
        />
        <button type="submit" className="btn-secondary whitespace-nowrap px-4 py-3" disabled={isPending}>
          {isPending ? "..." : "Calcular"}
        </button>
      </form>
      <p className="mt-2 text-[11px] text-concrete-500">
        Motoboy Curitiba/RM (regras locais) ou Correios/Sedex via Melhor Envio.
      </p>

      {result && (
        <div className="mt-4 space-y-2" aria-live="polite">
          {!result.valid && (
            <p className="text-sm text-danger-600" role="alert">{result.message}</p>
          )}
          {result.valid && result.options.map((opt) => (
            <div
              key={opt.id}
              className={`border px-3 py-3 text-sm ${opt.available ? "border-ink-950 bg-surface" : "border-concrete-200 bg-paper-50 text-concrete-500"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink-950">{opt.label}</p>
                  <p className="mt-1 text-[11px] text-concrete-500">
                    {opt.method === "MOTOBOY" ? "Motoboy" : "Correios/Sedex"}
                    {opt.etaDays !== undefined ? ` · prazo ref.: ${opt.etaDays} dia(s)` : ""}
                  </p>
                  {opt.reason && <p className="mt-1 text-[11px] text-concrete-700">{opt.reason}</p>}
                </div>
                <div className="shrink-0 text-right font-mono text-sm">
                  {!opt.available ? (
                    <span className="text-concrete-500">Indisponível</span>
                  ) : opt.priceCents === null ? (
                    <span className="text-concrete-700">A cotar</span>
                  ) : (
                    <span className="text-ink-950">{formatBRL(opt.priceCents)}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
          {result.valid && result.message && (
            <p className="text-sm text-concrete-700">{result.message}</p>
          )}
          <p className="pt-1 text-[10px] text-concrete-500">
            Valores motoboy provisórios (Z1 R$15 / Z2 R$20 / Z3 R$28). Correios: cotação real via Melhor Envio quando configurado.
          </p>
        </div>
      )}
    </div>
  );
}
