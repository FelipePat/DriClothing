"use client";

import { useState } from "react";
import { formatBRL } from "@/lib/utils";
import { ShippingCalculator } from "./shipping-calculator";

type Variant = {
  id: string;
  sku: string;
  size: string;
  color: string | null;
  priceCents: number;
  stockQty: number;
  active: boolean;
};

export function ProductPurchaseBox({
  productName,
  variants
}: {
  productName: string;
  variants: Variant[];
}) {
  const activeVariants = variants.filter((v) => v.active);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const selected = activeVariants.find((v) => v.id === selectedId) || null;
  const minPrice = activeVariants.length > 0 ? Math.min(...activeVariants.map((v) => v.priceCents)) : 0;
  const displayPrice = selected?.priceCents ?? minPrice;
  const allOut = activeVariants.length === 0 || activeVariants.every((v) => v.stockQty <= 0);

  function handleAdd() {
    if (!selected) {
      setMessage("Selecione um tamanho para continuar.");
      return;
    }
    if (selected.stockQty <= 0) {
      setMessage("Este tamanho está sem estoque.");
      return;
    }
    // E3 stub: carrinho completo será implementado no próximo épico.
    setMessage(
      `"${productName}" (${selected.size}) foi registrado no interesse de compra. Carrinho/checkout será ativado na etapa E3.`
    );
  }

  return (
    <div>
      <p className="mt-4 font-mono text-xl">{formatBRL(displayPrice)}</p>
      {allOut && (
        <p className="mt-3 inline-block border border-danger-600/30 bg-danger-100 px-3 py-2 text-sm text-danger-600">
          Produto esgotado no momento.
        </p>
      )}

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="label-meta">Tamanho</p>
          <button
            type="button"
            className="font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-700 underline underline-offset-4 hover:text-olive-700"
            onClick={() => window.alert("Guia de medidas (placeholder): P 68x50cm | M 70x52cm | G 72x54cm | GG 74x56cm. Confirme a arte/grade final com o dono.")}
          >
            Guia de medidas
          </button>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Selecionar tamanho">
          {activeVariants.map((v) => {
            const out = v.stockQty <= 0;
            const isSelected = selectedId === v.id;
            return (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={out}
                onClick={() => {
                  setSelectedId(v.id);
                  setMessage(null);
                }}
                className={[
                  "min-w-[52px] border px-4 py-3 font-mono text-xs uppercase tracking-[0.06em] transition",
                  out
                    ? "cursor-not-allowed border-concrete-200 text-concrete-400 line-through"
                    : isSelected
                      ? "border-ink-950 bg-ink-950 text-paper-50"
                      : "border-ink-950 text-ink-950 hover:bg-paper-100"
                ].join(" ")}
                title={out ? "Sem estoque" : `${v.stockQty} em estoque`}
              >
                {v.size}
              </button>
            );
          })}
        </div>
        {selected && (
          <p className="mt-3 text-xs text-concrete-700">
            {selected.stockQty > 0 ? (
              <span>
                <span className="text-success-600">Em estoque</span> ({selected.stockQty} un.) · SKU {selected.sku}
              </span>
            ) : (
              <span className="text-danger-600">Sem estoque para este tamanho.</span>
            )}
          </p>
        )}
        {!selected && activeVariants.length > 0 && (
          <p className="mt-3 text-xs text-concrete-500">Selecione um tamanho.</p>
        )}
      </div>

      <div className="mt-8 space-y-3">
        <button
          type="button"
          className="btn-primary w-full"
          onClick={handleAdd}
          disabled={allOut}
        >
          {allOut ? "Esgotado" : "Adicionar ao carrinho"}
        </button>
        {message && (
          <div className="border border-concrete-200 bg-surface px-4 py-3 text-sm text-concrete-700" role="status">
            {message}
          </div>
        )}
        <p className="text-[11px] text-concrete-500">
          Carrinho/checkout completo: etapa E3. Nenhuma cobrança é realizada nesta versão.
        </p>
      </div>

      <div className="mt-8">
        <ShippingCalculator />
      </div>
    </div>
  );
}
