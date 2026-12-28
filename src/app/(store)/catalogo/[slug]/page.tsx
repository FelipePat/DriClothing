import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/modules/catalog/queries";
import { ProductPurchaseBox } from "@/components/store/product-purchase-box";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Produto não encontrado" };
  const title = product.seoTitle || product.name;
  const description =
    product.seoDescription ||
    `${product.name} — DRIL Clothing. Streetwear autoral.`;
  return {
    title,
    description,
    alternates: { canonical: `/catalogo/${product.slug}` },
    openGraph: {
      title,
      description,
      images: product.images[0]?.url ? [{ url: product.images[0].url, alt: product.images[0].alt }] : []
    }
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const activeVariants = product.variants.filter((v) => v.active);
  const minPrice = activeVariants.length > 0 ? Math.min(...activeVariants.map((v) => v.priceCents)) : 0;
  const maxPrice = activeVariants.length > 0 ? Math.max(...activeVariants.map((v) => v.priceCents)) : 0;
  const totalStock = activeVariants.reduce((acc, v) => acc + v.stockQty, 0);

  return (
    <div className="container-store py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-500">
        <Link href="/" className="hover:text-ink-950">Home</Link>
        <span>/</span>
        <Link href="/catalogo" className="hover:text-ink-950">Catálogo</Link>
        {product.category && (
          <>
            <span>/</span>
            <Link href={`/catalogo?categoria=${product.category.slug}`} className="hover:text-ink-950">
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-ink-950">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div>
          <div className="relative aspect-[4/5] border border-ink-950 bg-paper-100">
            {product.images[0]?.url ? (
              <Image
                src={product.images[0].url}
                alt={product.images[0].alt || `ARTE DO DONO — PLACEHOLDER (${product.name})`}
                fill
                className="object-cover"
                sizes="(max-width:768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center p-6">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-concrete-500">
                  ARTE DO DONO — PLACEHOLDER
                </span>
              </div>
            )}
            {product.images[0]?.isPlaceholder && (
              <span className="absolute left-3 top-3 border border-ink-950 bg-paper-50 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em]">
                Placeholder
              </span>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <div key={`${img.url}-${idx}`} className="relative aspect-square border border-concrete-200 bg-paper-100">
                  <Image src={img.url} alt={img.alt} fill className="object-cover" sizes="10vw" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="label-meta mb-2">DRIL / Produto</p>
          <h1 className="font-display text-4xl uppercase tracking-[0.02em] md:text-5xl">{product.name}</h1>

          {minPrice !== maxPrice && minPrice > 0 && (
            <p className="mt-2 text-sm text-concrete-700">
              A partir de {formatBRL(minPrice)}
            </p>
          )}

          <p className="mt-6 text-sm leading-7 text-concrete-700 whitespace-pre-line">{product.description}</p>

          <div className="mt-4 flex flex-wrap gap-3 text-[11px] font-mono uppercase tracking-[0.06em] text-concrete-500">
            {product.category && <span>Categoria: {product.category.name}</span>}
            {product.collection && <span>Coleção: {product.collection.name}</span>}
            <span>{totalStock > 0 ? `${totalStock} un. em estoque` : "Sem estoque"}</span>
          </div>

          <ProductPurchaseBox productName={product.name} variants={product.variants} />

          <div className="mt-8 border-t border-concrete-200 pt-6">
            <h2 className="label-meta mb-3">Detalhes</h2>
            <ul className="space-y-2 text-sm text-concrete-700">
              <li>• Composição/cuidados: a confirmar com a peça real (placeholder).</li>
              <li>• Modelagem: grade P–GG (confirmar medidas finais).</li>
              <li>• Arte: ARTE DO DONO — PLACEHOLDER (substituível sem refatoração).</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
