import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/server/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  let stats = { products: 0, orders: 0, activeProducts: 0, categories: 0 };
  let dbOk = true;
  try {
    const [products, activeProducts, orders, categories] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { status: "ACTIVE" } }),
      prisma.order.count(),
      prisma.category.count()
    ]);
    stats = { products, orders, activeProducts, categories };
  } catch {
    dbOk = false;
  }

  return (
    <div>
      <p className="label-meta mb-2">Painel</p>
      <h1 className="font-display text-4xl uppercase tracking-[0.02em]">Dashboard</h1>
      <p className="mt-2 text-sm text-concrete-700">
        Bem-vindo, {session?.user?.name || "admin"}. Admin MVP (E5) — catálogo/estoque básico.
      </p>

      {!dbOk && (
        <div className="mt-6 border border-warn-600/40 bg-[#FBF6EE] px-4 py-3 text-sm text-concrete-700">
          Banco não conectado. Configure <code className="font-mono">DATABASE_URL</code>, rode migrations e seed para ver dados reais.
        </div>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <div className="border border-ink-950 bg-surface p-5">
          <p className="label-meta">Produtos</p>
          <p className="mt-3 font-display text-4xl">{stats.products}</p>
          <p className="mt-2 text-sm text-concrete-700">{stats.activeProducts} ativos</p>
        </div>
        <div className="border border-ink-950 bg-surface p-5">
          <p className="label-meta">Categorias</p>
          <p className="mt-3 font-display text-4xl">{stats.categories}</p>
          <p className="mt-2 text-sm text-concrete-700">Organização do catálogo</p>
        </div>
        <div className="border border-ink-950 bg-surface p-5">
          <p className="label-meta">Pedidos</p>
          <p className="mt-3 font-display text-4xl">{stats.orders}</p>
          <p className="mt-2 text-sm text-concrete-700">Total registrado</p>
        </div>
        <div className="border border-ink-950 bg-surface p-5">
          <p className="label-meta">Status</p>
          <p className="mt-3 font-display text-2xl uppercase">E2+E5</p>
          <p className="mt-2 text-sm text-concrete-700">Catálogo + admin CRUD base.</p>
        </div>
      </div>

      <div className="mt-8 border border-concrete-200 bg-surface p-5">
        <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Atalhos</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/admin/produtos/novo" className="btn-primary">Novo produto</Link>
          <Link href="/admin/produtos" className="btn-secondary">Produtos</Link>
          <Link href="/admin/categorias" className="btn-secondary">Categorias</Link>
          <Link href="/admin/colecoes" className="btn-secondary">Coleções</Link>
        </div>
      </div>

      <div className="mt-6 border border-concrete-200 bg-surface p-5">
        <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Próximos passos</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-concrete-700">
          <li>Carrinho (E3): sessão/token, itens, subtotal e revalidação de estoque.</li>
          <li>Checkout (E3): endereço/CEP, cotação frete real (Melhor Envio com token) e criação de pedido.</li>
          <li>Pagamento (E4): Mercado Pago sandbox + webhook idempotente.</li>
        </ul>
      </div>
    </div>
  );
}
