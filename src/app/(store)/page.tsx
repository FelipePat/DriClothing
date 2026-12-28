import Link from "next/link";
import { getActiveProducts } from "@/modules/catalog/queries";
import { ProductCard } from "@/components/store/product-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getActiveProducts();

  return (
    <>
      <section className="border-b border-ink-950 bg-ink-950 text-paper-50">
        <div className="container-store grid min-h-[70vh] gap-8 py-12 md:grid-cols-12 md:items-end md:py-20">
          <div className="md:col-span-7">
            <p className="label-meta mb-4 text-concrete-400">Streetwear autoral / Curitiba</p>
            <h1 className="max-w-4xl font-display text-5xl uppercase leading-[0.92] tracking-[0.02em] md:text-7xl">
              Roupa de rua.
              <br />
              Não de vitrine.
            </h1>
            <p className="mt-6 max-w-lg text-base text-paper-100 md:text-lg">
              DRIL é arquivo urbano: corte seco, presença e arte própria.
              Sem template. Sem polimento falso.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="btn-primary border-paper-50 bg-paper-50 text-ink-950 hover:border-olive-600 hover:bg-olive-600 hover:text-paper-50">
                Ver catálogo
              </Link>
              <Link href="/catalogo" className="btn-secondary border-paper-50 text-paper-50 hover:bg-paper-50 hover:text-ink-950">
                Arquivo 01
              </Link>
            </div>
          </div>
          <div className="md:col-span-5">
            <div className="relative flex aspect-[4/5] items-end border border-concrete-700 bg-concrete-700/20 p-6">
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(242,240,235,0.06)_0%,rgba(242,240,235,0)_60%)]" />
              <div className="relative border border-paper-50/40 bg-ink-950/40 p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-paper-100">
                  ARTE DO DONO — PLACEHOLDER
                </p>
                <p className="mt-2 text-sm text-concrete-200">
                  Área reservada para campanha/estampa real.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-ink-950">
        <div className="container-store py-12 md:py-16">
          <div className="mb-8 flex items-end justify-between gap-4 border-b border-concrete-200 pb-4">
            <div>
              <p className="label-meta mb-2">Arquivo atual</p>
              <h2 className="font-display text-4xl uppercase tracking-[0.02em] md:text-5xl">
                Peças em destaque
              </h2>
            </div>
            <Link href="/catalogo" className="font-mono text-[12px] uppercase tracking-[0.08em] underline underline-offset-4 hover:text-olive-700">
              Ver tudo
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper-100">
        <div className="container-store grid gap-8 py-12 md:grid-cols-3 md:py-16">
          <div className="border-t-2 border-ink-950 pt-4">
            <p className="label-meta mb-2">Frete</p>
            <p className="text-sm text-concrete-700">
              Motoboy Curitiba/RM e Correios por CEP. Você escolhe.
            </p>
          </div>
          <div className="border-t-2 border-ink-950 pt-4">
            <p className="label-meta mb-2">Pagamento</p>
            <p className="text-sm text-concrete-700">
              Mercado Pago (Pix/cartão) em integração segura. Sandbox no desenvolvimento.
            </p>
          </div>
          <div className="border-t-2 border-ink-950 pt-4">
            <p className="label-meta mb-2">Identidade</p>
            <p className="text-sm text-concrete-700">
              Arte autoral do dono. Placeholders neutros até a arte final.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
