import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminProdutosPage() {
  let products: Array<{
    id: string;
    name: string;
    slug: string;
    status: string;
    variants: Array<{ sku: string; size: string; priceCents: number; stockQty: number; active: boolean }>;
  }> = [];
  let dbOk = true;

  try {
    products = await prisma.product.findMany({
      include: { variants: { orderBy: { size: "asc" } } },
      orderBy: { createdAt: "desc" }
    });
  } catch {
    dbOk = false;
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-meta mb-2">Catálogo</p>
          <h1 className="font-display text-4xl uppercase tracking-[0.02em]">Produtos</h1>
          <p className="mt-2 text-sm text-concrete-700">
            CRUD de produtos, variantes, imagens e ajuste de estoque.
          </p>
        </div>
        <Link href="/admin/produtos/novo" className="btn-primary">Novo produto</Link>
      </div>

      {!dbOk && (
        <div className="mt-6 border border-warn-600/40 bg-[#FBF6EE] px-4 py-3 text-sm text-concrete-700">
          Banco não conectado. Configure DATABASE_URL e rode migrations/seed.
        </div>
      )}

      <div className="mt-8 overflow-x-auto border border-ink-950 bg-surface">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-ink-950 bg-paper-100 font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-700">
            <tr>
              <th className="px-4 py-3">Produto</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Variantes</th>
              <th className="px-4 py-3">Preço (base)</th>
              <th className="px-4 py-3">Estoque</th>
              <th className="px-4 py-3">Ação</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-concrete-700" colSpan={6}>
                  Nenhum produto encontrado.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const totalStock = p.variants.reduce((acc, v) => acc + v.stockQty, 0);
                const basePrice = p.variants[0]?.priceCents ?? 0;
                const activeVariants = p.variants.filter((v) => v.active).length;
                return (
                  <tr key={p.id} className="border-t border-concrete-200 align-top">
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink-950">{p.name}</div>
                      <div className="font-mono text-[11px] text-concrete-500">{p.slug}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] uppercase">{p.status}</td>
                    <td className="px-4 py-3 text-concrete-700">
                      <div>{p.variants.map((v) => v.size).join(", ") || "—"}</div>
                      <div className="mt-1 text-[11px] text-concrete-500">{activeVariants}/{p.variants.length} ativas</div>
                    </td>
                    <td className="px-4 py-3">{basePrice ? formatBRL(basePrice) : "—"}</td>
                    <td className="px-4 py-3">{totalStock}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin/produtos/${p.id}`} className="font-mono text-[11px] uppercase tracking-[0.06em] underline underline-offset-4 hover:text-olive-700">
                        Editar
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
