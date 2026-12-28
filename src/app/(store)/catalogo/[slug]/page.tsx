import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export default async function ProductPage({ params }: Props) {
  let product = null;
  try {
    product = await prisma.product.findUnique({
      where: { slug: params.slug },
      include: {
        images: { orderBy: { position: "asc" } },
        variants: { where: { active: true }, orderBy: { size: "asc" } }
      }
    });
  } catch {
    // DB indisponível em ambiente sem configuração
  }

  if (!product) {
    // fallback para seed conhecido
    if (params.slug === "camiseta-arquivo-01") {
      product = {
        name: "Camiseta Arquivo 01 (Seed)",
        description: "Produto placeholder. ARTE DO DONO — PLACEHOLDER.",
        images: [{ url: "/placeholders/produto-frente.svg", alt: "ARTE DO DONO — PLACEHOLDER", isPlaceholder: true }],
        variants: [
          { id: "v1", size: "P", priceCents: 18990, stockQty: 10 },
          { id: "v2", size: "M", priceCents: 18990, stockQty: 8 },
          { id: "v3", size: "G", priceCents: 18990, stockQty: 5 },
          { id: "v4", size: "GG", priceCents: 18990, stockQty: 2 }
        ]
      } as any;
    } else {
      notFound();
    }
  }

  const image = product.images[0];
  const price = product.variants[0]?.priceCents ?? 0;

  return (
    <div className="container-store py-10 md:py-14">
      <Link href="/catalogo" className="label-meta inline-block mb-6 hover:text-olive-700">
        ← Voltar ao catálogo
      </Link>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/5] border border-ink-950 bg-paper-100">
          {image?.url ? (
            <Image src={image.url} alt={image.alt || "ARTE DO DONO — PLACEHOLDER"} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" />
          ) : (
            <div className="flex h-full items-center justify-center p-6">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-concrete-500">ARTE DO DONO — PLACEHOLDER</span>
            </div>
          )}
        </div>
        <div>
          <p className="label-meta mb-2">DRIL / Produto</p>
          <h1 className="font-display text-4xl uppercase tracking-[0.02em] md:text-5xl">{product.name}</h1>
          <p className="mt-4 font-mono text-xl">{formatBRL(price)}</p>
          <p className="mt-6 text-sm leading-7 text-concrete-700">{product.description}</p>

          <div className="mt-8">
            <p className="label-meta mb-3">Tamanho</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v: any) => (
                <span
                  key={v.id}
                  className={`border px-4 py-3 font-mono text-xs uppercase tracking-[0.06em] ${v.stockQty > 0 ? "border-ink-950 text-ink-950" : "border-concrete-200 text-concrete-400 line-through"}`}
                  title={v.stockQty > 0 ? `${v.stockQty} em estoque` : "Sem estoque"}
                >
                  {v.size}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 border border-concrete-200 bg-paper-100 p-4 text-sm text-concrete-700">
            <p className="font-semibold text-ink-950">Fundação (E1)</p>
            <p className="mt-1">Carrinho e checkout serão implementados nas próximas etapas (E2/E3). Esta PDP é placeholder funcional de catálogo.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
