import Image from "next/image";
import Link from "next/link";
import { formatBRL } from "@/lib/utils";
import type { CatalogProduct } from "@/modules/catalog/queries";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <article className="group border border-ink-950 bg-surface">
      <Link href={`/catalogo/${product.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden border-b border-ink-950 bg-paper-100">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt || `ARTE DO DONO — PLACEHOLDER (${product.name})`}
              fill
              className="object-cover transition duration-200 group-hover:scale-[1.01]"
              sizes="(max-width: 768px) 50vw, 25vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-6 text-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-concrete-500">
                ARTE DO DONO — PLACEHOLDER
              </span>
            </div>
          )}
          {product.isPlaceholder && (
            <span className="absolute left-3 top-3 border border-ink-950 bg-paper-50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em]">
              Placeholder
            </span>
          )}
        </div>
        <div className="p-4">
          <p className="label-meta mb-2">DRIL / Arquivo</p>
          <h3 className="font-body text-base font-semibold uppercase tracking-[0.02em] text-ink-950">
            {product.name}
          </h3>
          <p className="mt-3 font-mono text-sm text-ink-950">
            {product.priceCents > 0 ? formatBRL(product.priceCents) : "Preço a definir"}
          </p>
        </div>
      </Link>
    </article>
  );
}
