import { getServerSession } from "next-auth";
import { authOptions } from "@/server/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  let stats = { products: 0, orders: 0, activeProducts: 0 };
  let dbOk = true;
  try {
    const [products, activeProducts, orders] = await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { status: "ACTIVE" } }),
      prisma.order.count()
    ]);
    stats = { products, orders, activeProducts };
  } catch {
    dbOk = false;
  }

  return (
    <div>
      <p className="label-meta mb-2">Painel</p>
      <h1 className="font-display text-4xl uppercase tracking-[0.02em]">Dashboard</h1>
      <p className="mt-2 text-sm text-concrete-700">
        Bem-vindo, {session?.user?.name || "admin"}. Fundação E1 — admin básico.
      </p>

      {!dbOk && (
        <div className="mt-6 border border-warn-600/40 bg-[#FBF6EE] px-4 py-3 text-sm text-concrete-700">
          Banco não conectado. Configure <code className="font-mono">DATABASE_URL</code>, rode migrations e seed para ver dados reais.
        </div>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="border border-ink-950 bg-surface p-5">
          <p className="label-meta">Produtos</p>
          <p className="mt-3 font-display text-4xl">{stats.products}</p>
          <p className="mt-2 text-sm text-concrete-700">{stats.activeProducts} ativos</p>
        </div>
        <div className="border border-ink-950 bg-surface p-5">
          <p className="label-meta">Pedidos</p>
          <p className="mt-3 font-display text-4xl">{stats.orders}</p>
          <p className="mt-2 text-sm text-concrete-700">Total registrado</p>
        </div>
        <div className="border border-ink-950 bg-surface p-5">
          <p className="label-meta">Status</p>
          <p className="mt-3 font-display text-2xl uppercase">E1 Fundação</p>
          <p className="mt-2 text-sm text-concrete-700">Checkout/pagamento nas próximas etapas.</p>
        </div>
      </div>

      <div className="mt-8 border border-concrete-200 bg-surface p-5">
        <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Próximos passos (E2/E3)</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-concrete-700">
          <li>CRUD completo de produtos/variantes/imagens no admin.</li>
          <li>Carrinho, checkout, frete por CEP e criação de pedido.</li>
          <li>Integração Mercado Pago sandbox com webhook idempotente.</li>
        </ul>
      </div>
    </div>
  );
}
