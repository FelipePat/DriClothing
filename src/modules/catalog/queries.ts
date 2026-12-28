import { prisma } from "@/lib/prisma";
import type { ProductStatus } from "@prisma/client";

export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  imageUrl: string | null;
  imageAlt: string | null;
  isPlaceholder: boolean;
  categorySlug: string | null;
  collectionSlug: string | null;
  availableSizes: string[];
  totalStock: number;
};

export type CatalogFilters = {
  category?: string;
  collection?: string;
  size?: string;
  q?: string;
};

export type ProductDetail = {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: ProductStatus | "ACTIVE";
  seoTitle: string | null;
  seoDescription: string | null;
  category: { name: string; slug: string } | null;
  collection: { name: string; slug: string } | null;
  images: Array<{ url: string; alt: string; isPlaceholder: boolean }>;
  variants: Array<{
    id: string;
    sku: string;
    size: string;
    color: string | null;
    priceCents: number;
    stockQty: number;
    active: boolean;
  }>;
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
    isPlaceholder: true,
    categorySlug: "camisetas",
    collectionSlug: "arquivo-01",
    availableSizes: ["P", "M", "G", "GG"],
    totalStock: 25
  }
];

const FALLBACK_DETAIL: ProductDetail = {
  id: "seed-1",
  name: "Camiseta Arquivo 01 (Seed)",
  slug: "camiseta-arquivo-01",
  description:
    "Produto placeholder para desenvolvimento. NÃO é item real. Arte/estampa do dono pendente (ARTE DO DONO — PLACEHOLDER).",
  status: "ACTIVE",
  seoTitle: "Camiseta Arquivo 01 | DRIL",
  seoDescription: "Produto placeholder do catálogo DRIL.",
  category: { name: "Camisetas", slug: "camisetas" },
  collection: { name: "Arquivo 01", slug: "arquivo-01" },
  images: [
    { url: "/placeholders/produto-frente.svg", alt: "ARTE DO DONO — PLACEHOLDER (frente)", isPlaceholder: true }
  ],
  variants: [
    { id: "v1", sku: "DRIL-ARQ01-P", size: "P", color: "PRETO", priceCents: 18990, stockQty: 10, active: true },
    { id: "v2", sku: "DRIL-ARQ01-M", size: "M", color: "PRETO", priceCents: 18990, stockQty: 8, active: true },
    { id: "v3", sku: "DRIL-ARQ01-G", size: "G", color: "PRETO", priceCents: 18990, stockQty: 5, active: true },
    { id: "v4", sku: "DRIL-ARQ01-GG", size: "GG", color: "PRETO", priceCents: 18990, stockQty: 2, active: true }
  ]
};

function matchesFallback(filters: CatalogFilters): boolean {
  if (filters.category && filters.category !== "camisetas") return false;
  if (filters.collection && filters.collection !== "arquivo-01") return false;
  if (filters.size && !FALLBACK_PRODUCTS[0].availableSizes.includes(filters.size)) return false;
  if (filters.q) {
    const q = filters.q.toLowerCase();
    const p = FALLBACK_PRODUCTS[0];
    if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q)) return false;
  }
  return true;
}

export async function getActiveProducts(filters: CatalogFilters = {}): Promise<CatalogProduct[]> {
  try {
    const products = await prisma.product.findMany({
      where: {
        status: "ACTIVE",
        ...(filters.category ? { category: { slug: filters.category } } : {}),
        ...(filters.collection ? { collection: { slug: filters.collection } } : {}),
        ...(filters.size ? { variants: { some: { active: true, size: filters.size } } } : {}),
        ...(filters.q
          ? {
              OR: [
                { name: { contains: filters.q, mode: "insensitive" } },
                { description: { contains: filters.q, mode: "insensitive" } }
              ]
            }
          : {})
      },
      include: {
        category: { select: { slug: true } },
        collection: { select: { slug: true } },
        images: { orderBy: { position: "asc" }, take: 1 },
        variants: { where: { active: true }, orderBy: { priceCents: "asc" } }
      },
      orderBy: { createdAt: "desc" }
    });

    if (products.length === 0 && !filters.category && !filters.collection && !filters.size && !filters.q) {
      return FALLBACK_PRODUCTS;
    }

    return products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      priceCents: p.variants[0]?.priceCents ?? 0,
      imageUrl: p.images[0]?.url ?? null,
      imageAlt: p.images[0]?.alt ?? null,
      isPlaceholder: p.images[0]?.isPlaceholder ?? true,
      categorySlug: p.category?.slug ?? null,
      collectionSlug: p.collection?.slug ?? null,
      availableSizes: [...new Set(p.variants.map((v) => v.size))],
      totalStock: p.variants.reduce((acc, v) => acc + v.stockQty, 0)
    }));
  } catch {
    return matchesFallback(filters) ? FALLBACK_PRODUCTS : [];
  }
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  try {
    const product = await prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      include: {
        category: { select: { name: true, slug: true } },
        collection: { select: { name: true, slug: true } },
        images: { orderBy: { position: "asc" } },
        variants: { orderBy: [{ size: "asc" }] }
      }
    });

    if (!product) {
      if (slug === FALLBACK_DETAIL.slug) return FALLBACK_DETAIL;
      return null;
    }

    return {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      status: product.status,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
      category: product.category ? { name: product.category.name, slug: product.category.slug } : null,
      collection: product.collection ? { name: product.collection.name, slug: product.collection.slug } : null,
      images: product.images.map((img) => ({
        url: img.url,
        alt: img.alt,
        isPlaceholder: img.isPlaceholder
      })),
      variants: product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        size: v.size,
        color: v.color,
        priceCents: v.priceCents,
        stockQty: v.stockQty,
        active: v.active
      }))
    };
  } catch {
    if (slug === FALLBACK_DETAIL.slug) return FALLBACK_DETAIL;
    return null;
  }
}

export type CatalogFilterOptions = {
  categories: Array<{ name: string; slug: string }>;
  collections: Array<{ name: string; slug: string }>;
  sizes: string[];
};

export async function getCatalogFilterOptions(): Promise<CatalogFilterOptions> {
  try {
    const [categories, collections, variants] = await Promise.all([
      prisma.category.findMany({
        where: { active: true, products: { some: { status: "ACTIVE" } } },
        select: { name: true, slug: true },
        orderBy: { position: "asc" }
      }),
      prisma.collection.findMany({
        where: { active: true, products: { some: { status: "ACTIVE" } } },
        select: { name: true, slug: true },
        orderBy: { name: "asc" }
      }),
      prisma.productVariant.findMany({
        where: { active: true, product: { status: "ACTIVE" } },
        select: { size: true },
        distinct: ["size"]
      })
    ]);

    const sizeOrder = ["PP", "P", "M", "G", "GG", "XG", "XXG"];
    const sizes = variants
      .map((v) => v.size)
      .sort((a, b) => {
        const ia = sizeOrder.indexOf(a.toUpperCase());
        const ib = sizeOrder.indexOf(b.toUpperCase());
        if (ia === -1 && ib === -1) return a.localeCompare(b);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      });

    if (categories.length === 0 && collections.length === 0 && sizes.length === 0) {
      return {
        categories: [{ name: "Camisetas", slug: "camisetas" }],
        collections: [{ name: "Arquivo 01", slug: "arquivo-01" }],
        sizes: ["P", "M", "G", "GG"]
      };
    }

    return { categories, collections, sizes };
  } catch {
    return {
      categories: [{ name: "Camisetas", slug: "camisetas" }],
      collections: [{ name: "Arquivo 01", slug: "arquivo-01" }],
      sizes: ["P", "M", "G", "GG"]
    };
  }
}
