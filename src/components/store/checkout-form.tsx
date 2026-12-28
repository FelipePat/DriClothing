"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useState, useTransition } from "react";
import { createOrderAction, type CheckoutState } from "@/modules/checkout/actions";
import { quoteShippingAction } from "@/modules/shipping/actions";
import type { ShippingQuoteResult } from "@/modules/shipping/quote";
import { formatBRL } from "@/lib/utils";

const initialState: CheckoutState = { ok: false, message: "" };

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary w-full" disabled={disabled || pending}>
      {pending ? "Processando pedido..." : "Confirmar pedido e ir para pagamento"}
    </button>
  );
}

export function CheckoutForm() {
  const [state, formAction] = useFormState(createOrderAction, initialState);
  const [cep, setCep] = useState("");
  const [quote, setQuote] = useState<ShippingQuoteResult | null>(null);
  const [selectedShipping, setSelectedShipping] = useState<string>("");
  const [isQuoting, startQuote] = useTransition();

  const selectedOption = quote?.options.find((o) => o.id === selectedShipping) ?? null;
  const shippingPrice = selectedOption?.available ? selectedOption.priceCents : null;
  const canSubmit = !!selectedOption && selectedOption.available && selectedOption.priceCents !== null;

  function handleQuote() {
    startQuote(async () => {
      const res = await quoteShippingAction(cep);
      setQuote(res);
      setSelectedShipping("");
    });
  }

  return (
    <form action={formAction} className="space-y-6">
      <section className="border border-concrete-200 bg-surface p-5">
        <h2 className="label-meta mb-4">Contato</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="fullName" className="label-meta mb-2 block">Nome completo *</label>
            <input id="fullName" name="fullName" className="input-field" required maxLength={120} autoComplete="name" />
          </div>
          <div>
            <label htmlFor="email" className="label-meta mb-2 block">E-mail *</label>
            <input id="email" name="email" type="email" className="input-field" required maxLength={160} autoComplete="email" />
          </div>
          <div>
            <label htmlFor="phone" className="label-meta mb-2 block">Telefone/WhatsApp *</label>
            <input id="phone" name="phone" className="input-field" required maxLength={30} autoComplete="tel" placeholder="(41) 99999-9999" />
          </div>
          <div>
            <label htmlFor="document" className="label-meta mb-2 block">CPF (opcional)</label>
            <input id="document" name="document" className="input-field" maxLength={20} />
          </div>
        </div>
      </section>

      <section className="border border-concrete-200 bg-surface p-5">
        <h2 className="label-meta mb-4">Endereço de entrega</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="cep" className="label-meta mb-2 block">CEP *</label>
            <div className="flex gap-2">
              <input
                id="cep"
                name="cep"
                className="input-field flex-1"
                required
                maxLength={9}
                autoComplete="postal-code"
                placeholder="00000-000"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
              />
              <button type="button" className="btn-secondary whitespace-nowrap px-4" onClick={handleQuote} disabled={isQuoting}>
                {isQuoting ? "..." : "Calcular frete"}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="street" className="label-meta mb-2 block">Rua *</label>
            <input id="street" name="street" className="input-field" required maxLength={160} autoComplete="address-line1" />
          </div>
          <div>
            <label htmlFor="number" className="label-meta mb-2 block">Número *</label>
            <input id="number" name="number" className="input-field" required maxLength={20} />
          </div>
          <div>
            <label htmlFor="complement" className="label-meta mb-2 block">Complemento</label>
            <input id="complement" name="complement" className="input-field" maxLength={60} autoComplete="address-line2" />
          </div>
          <div>
            <label htmlFor="district" className="label-meta mb-2 block">Bairro *</label>
            <input id="district" name="district" className="input-field" required maxLength={80} />
          </div>
          <div>
            <label htmlFor="city" className="label-meta mb-2 block">Cidade *</label>
            <input id="city" name="city" className="input-field" required maxLength={80} autoComplete="address-level2" />
          </div>
          <div>
            <label htmlFor="state" className="label-meta mb-2 block">UF *</label>
            <input id="state" name="state" className="input-field" required maxLength={2} placeholder="PR" autoComplete="address-level1" />
          </div>
        </div>

        <div className="mt-6">
          <p className="label-meta mb-3">Frete *</p>
          {!quote && <p className="text-sm text-concrete-700">Informe o CEP e clique em &quot;Calcular frete&quot;.</p>}
          {quote && !quote.valid && (
            <p className="text-sm text-danger-600" role="alert">{quote.message}</p>
          )}
          {quote && quote.valid && (
            <div className="space-y-2" aria-live="polite">
              {quote.options.map((opt) => {
                const disabled = !opt.available || opt.priceCents === null;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3 border px-4 py-3 text-sm ${selectedShipping === opt.id ? "border-ink-950 bg-paper-50" : "border-concrete-200 bg-surface"} ${disabled ? "opacity-70" : ""}`}
                  >
                    <input
                      type="radio"
                      name="shippingOption"
                      value={opt.id}
                      disabled={disabled}
                      checked={selectedShipping === opt.id}
                      onChange={() => {
                        setSelectedShipping(opt.id);
                      }}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium text-ink-950">{opt.label}</p>
                          <p className="mt-1 text-[11px] text-concrete-500">
                            {opt.method === "MOTOBOY" ? "Motoboy" : "Correios/Sedex"}
                            {opt.etaDays !== undefined ? ` · prazo ref.: ${opt.etaDays} dia(s)` : ""}
                          </p>
                          {opt.reason && <p className="mt-1 text-[11px] text-concrete-700">{opt.reason}</p>}
                        </div>
                        <div className="shrink-0 font-mono text-sm">
                          {!opt.available ? (
                            <span className="text-concrete-500">Indisponível</span>
                          ) : opt.priceCents === null ? (
                            <span className="text-concrete-700">A cotar</span>
                          ) : (
                            <span>{formatBRL(opt.priceCents)}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </label>
                );
              })}
              {quote.options.some((o) => o.available && o.priceCents === null) && (
                <p className="text-[11px] text-concrete-500">
                  Opções &quot;A cotar&quot; exigem integração Melhor Envio configurada (token). Use motoboy quando disponível ou configure o token.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Campos escondidos usados pela action */}
        <input type="hidden" name="shippingMethod" value={selectedOption?.method ?? ""} />
        <input type="hidden" name="shippingRuleId" value={selectedOption?.id ?? ""} />
      </section>

      <section className="border border-concrete-200 bg-surface p-5">
        <h2 className="label-meta mb-4">Pagamento</h2>
        <div className="space-y-2">
          <label className="flex items-center gap-3 border border-concrete-200 px-4 py-3 text-sm">
            <input type="radio" name="paymentMethod" value="PIX" defaultChecked />
            <span>Pix (Mercado Pago - sandbox/mock)</span>
          </label>
          <label className="flex items-center gap-3 border border-concrete-200 px-4 py-3 text-sm">
            <input type="radio" name="paymentMethod" value="CARD" />
            <span>Cartão (Mercado Pago - sandbox/mock)</span>
          </label>
        </div>
        <p className="mt-3 text-[11px] text-concrete-500">
          Ambiente de desenvolvimento: sem credenciais reais o pagamento é simulado (mock). Com <code className="font-mono">MERCADOPAGO_ACCESS_TOKEN</code> configurado, o checkout redireciona para o Mercado Pago sandbox.
        </p>
      </section>

      <div className="border border-ink-950 bg-paper-50 p-5">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-concrete-700">Frete selecionado</span>
          <span className="font-mono">{shippingPrice !== null ? formatBRL(shippingPrice) : "—"}</span>
        </div>
        <p className="mt-2 text-[11px] text-concrete-500">
          Total final (com frete) é calculado e validado no servidor ao confirmar.
        </p>
      </div>

      {state.message && !state.ok && (
        <div className="border border-danger-600/30 bg-danger-100 px-4 py-3 text-sm text-danger-600" role="alert">
          {state.message}
        </div>
      )}

      <SubmitButton disabled={!canSubmit} />
      {!canSubmit && (
        <p className="text-xs text-concrete-500">Calcule o frete e selecione uma opção disponível com valor para continuar.</p>
      )}
    </form>
  );
}
