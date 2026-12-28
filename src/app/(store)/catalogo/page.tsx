import { getActiveProducts } from "@/modules/catalog/queries";
import { ProductCard } from "@/components/store/product-card";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Catálogo"
};

export default async function CatalogoPage() {
  const products = await getActiveProducts();

  return (
    <div className="container-store py-10 md:py-14">
      <div className="mb-8 border-b border-concrete-200 pb-5">
        <p className="label-meta mb-2">DRIL / Catálogo</p>
        <h1 className="font-display text-5xl uppercase tracking-[0.02em] md:text-6xl">Catálogo</h1>
        <p className="mt-3 max-w-2xl text-sm text-concrete-700">
          Produtos ativos. Preços em BRL. Imagens podem ser placeholders até a arte final do dono.
        </p>
      </div>

      {products.length === 0 ? (
        <div className="border border-concrete-200 bg-surface p-8 text-sm text-concrete-700">
          Nenhum produto ativo no momento.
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
