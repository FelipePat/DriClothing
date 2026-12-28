"use client";

import { useTransition, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatBRL } from "@/lib/utils";
import { updateCartItemAction, removeCartItemAction } from "@/modules/cart/actions";
import type { CartViewItem } from "@/modules/cart/actions";

export function CartItems({ items }: { items: CartViewItem[] }) {
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function update(itemId: string, quantity: number) {
    setError(null);
    setPendingId(itemId);
    startTransition(async () => {
      const res = await updateCartItemAction(itemId, quantity);
      if (!res.ok) setError(res.message);
      setPendingId(null);
    });
  }

  function remove(itemId: string) {
    setError(null);
    setPendingId(itemId);
    startTransition(async () => {
      const res = await removeCartItemAction(itemId);
      if (!res.ok) setError(res.message);
      setPendingId(null);
    });
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="border border-danger-600/30 bg-danger-100 px-4 py-3 text-sm text-danger-600" role="alert">
          {error}
        </div>
      )}
      {items.map((item) => {
        const busy = isPending && pendingId === item.id;
        return (
          <div key={item.id} className="grid grid-cols-[96px_1fr] gap-4 border border-concrete-200 bg-surface p-4 md:grid-cols-[120px_1fr_auto] md:items-center">
            <div className="relative aspect-[4/5] border border-concrete-200 bg-paper-100">
              {item.imageUrl ? (
                <Image src={item.imageUrl} alt={item.imageAlt || item.name} fill className="object-cover" sizes="120px" />
              ) : (
                <div className="flex h-full items-center justify-center p-2 text-center">
                  <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-concrete-500">Placeholder</span>
                </div>
              )}
            </div>
            <div>
              <p className="label-meta mb-1">DRIL</p>
              <Link href={`/catalogo/${item.slug}`} className="font-body text-base font-semibold uppercase tracking-[0.02em] hover:text-olive-700">
                {item.name}
              </Link>
              <p className="mt-1 text-sm text-concrete-700">
                Tamanho: <span className="font-mono">{item.size}</span>
                {item.color ? <span> / {item.color}</span> : null}
              </p>
              <p className="mt-2 font-mono text-sm">{formatBRL(item.unitPriceCents)}</p>
              {item.issue && (
                <p className="mt-2 text-xs text-danger-600" role="alert">{item.issue}</p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center border border-ink-950">
                  <button
                    type="button"
                    className="px-3 py-2 font-mono text-sm hover:bg-paper-100 disabled:opacity-50"
                    onClick={() => update(item.id, item.quantity - 1)}
                    disabled={busy}
                    aria-label={`Diminuir quantidade de ${item.name}`}
                  >
                    −
                  </button>
                  <span className="min-w-[40px] px-2 py-2 text-center font-mono text-sm" aria-live="polite">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    className="px-3 py-2 font-mono text-sm hover:bg-paper-100 disabled:opacity-50"
                    onClick={() => update(item.id, item.quantity + 1)}
                    disabled={busy || item.quantity >= item.stockQty}
                    aria-label={`Aumentar quantidade de ${item.name}`}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-500 underline underline-offset-4 hover:text-danger-600 disabled:opacity-50"
                  onClick={() => remove(item.id)}
                  disabled={busy}
                >
                  Remover
                </button>
                {busy && <span className="text-xs text-concrete-500">Atualizando...</span>}
              </div>
            </div>
            <div className="col-span-2 md:col-span-1 md:text-right">
              <p className="label-meta mb-1">Subtotal</p>
              <p className="font-mono text-base">{formatBRL(item.lineTotalCents)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
