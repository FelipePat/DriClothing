import { prisma } from "@/lib/prisma";

export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  imageUrl: string | null;
  imageAlt: string | null;
  isPlaceholder: boolean;
};

const FALLBACK_PRODUCTS: CatalogProduct[] = [
  {
    id: "seed-1",
    name: "Camiseta Arquivo 01 (Seed)",
    slug: "camiseta-arquivo-01",
    description: "Produto placeholder. ARTE DO DONO — PLACEHOLDER.",
    priceCents: 18990,
    imageUrl: "/placeholders/produto-frente.svg",
    imageAlt: "ARTE DO DONO — PLACEHOLDER",
    isPlaceholder: true
  }
];

export async function getActiveProducts(): Promise<CatalogProduct[]> {
  try {
    const products = await prisma.product.findMany({
      where: { status: "ACTIVE" },
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
        variants: { where: { active: true }, orderBy: { priceCents: "asc" }, take: 1 }
      },
      orderBy: { createdAt: "desc" }
    });

    if (products.length === 0) return FALLBACK_PRODUCTS;

    return products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      priceCents: p.variants[0]?.priceCents ?? 0,
      imageUrl: p.images[0]?.url ?? null,
      imageAlt: p.images[0]?.alt ?? null,
      isPlaceholder: p.images[0]?.isPlaceholder ?? true
    }));
  } catch {
    return FALLBACK_PRODUCTS;
  }
}
