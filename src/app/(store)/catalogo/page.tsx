import type { Metadata } from "next";
import { getActiveProducts, getCatalogFilterOptions } from "@/modules/catalog/queries";
import { ProductCard } from "@/components/store/product-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Catálogo DRIL — streetwear autoral. Produtos ativos, edição limitada, arte do dono.",
  alternates: { canonical: "/catalogo" }
};

type Props = {
  searchParams?: { categoria?: string; colecao?: string; tamanho?: string; q?: string };
};

export default async function CatalogoPage({ searchParams }: Props) {
  const filters = {
    category: searchParams?.categoria || undefined,
    collection: searchParams?.colecao || undefined,
    size: searchParams?.tamanho || undefined,
    q: searchParams?.q || undefined
  };

  const [products, options] = await Promise.all([
    getActiveProducts(filters),
    getCatalogFilterOptions()
  ]);

  const hasFilters = !!(filters.category || filters.collection || filters.size || filters.q);

  return (
    <div className="container-store py-10 md:py-14">
      <div className="mb-8 border-b border-concrete-200 pb-5">
        <p className="label-meta mb-2">DRIL / Catálogo</p>
        <h1 className="font-display text-5xl uppercase tracking-[0.02em] md:text-6xl">Catálogo</h1>
        <p className="mt-3 max-w-2xl text-sm text-concrete-700">
          Produtos ativos. Preços em BRL. Imagens podem ser placeholders até a arte final do dono.
        </p>
      </div>

      <form className="mb-8 grid gap-3 border border-concrete-200 bg-surface p-4 md:grid-cols-5 md:items-end" method="get">
        <div>
          <label htmlFor="q" className="label-meta mb-2 block">Busca</label>
          <input id="q" name="q" defaultValue={filters.q || ""} className="input-field" placeholder="Nome do produto" />
        </div>
        <div>
          <label htmlFor="categoria" className="label-meta mb-2 block">Categoria</label>
          <select id="categoria" name="categoria" defaultValue={filters.category || ""} className="input-field">
            <option value="">Todas</option>
            {options.categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="colecao" className="label-meta mb-2 block">Coleção</label>
          <select id="colecao" name="colecao" defaultValue={filters.collection || ""} className="input-field">
            <option value="">Todas</option>
            {options.collections.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tamanho" className="label-meta mb-2 block">Tamanho</label>
          <select id="tamanho" name="tamanho" defaultValue={filters.size || ""} className="input-field">
            <option value="">Todos</option>
            {options.sizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary flex-1">Filtrar</button>
          {hasFilters && (
            <a href="/catalogo" className="btn-secondary px-4">Limpar</a>
          )}
        </div>
      </form>

      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-500">
          {products.length} produto{products.length === 1 ? "" : "s"}
        </p>
        {hasFilters && (
          <p className="text-xs text-concrete-500">Filtros ativos.</p>
        )}
      </div>

      {products.length === 0 ? (
        <div className="border border-concrete-200 bg-surface p-8 text-sm text-concrete-700">
          <p className="font-medium text-ink-950">Nenhum produto encontrado.</p>
          <p className="mt-2">Tente remover filtros ou buscar outro termo.</p>
          {hasFilters && (
            <a href="/catalogo" className="btn-secondary mt-4 inline-flex">Limpar filtros</a>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
