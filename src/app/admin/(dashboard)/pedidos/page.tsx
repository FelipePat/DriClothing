import Link from "next/link";
import { listAdminOrders } from "@/modules/orders/queries";
import { formatBRL } from "@/lib/utils";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, SHIPPING_STATUS_LABELS } from "@/modules/orders/service";

export const dynamic = "force-dynamic";

function badgeClass(status: string): string {
  if (status === "PAID" || status === "DELIVERED") return "border-olive-700 text-olive-700";
  if (status === "CANCELED" || status === "FAILED" || status === "REFUNDED" || status === "CHARGEBACK") return "border-danger-600 text-danger-600";
  if (status === "PENDING_PAYMENT" || status === "PENDING") return "border-warn-600 text-warn-600";
  return "border-concrete-300 text-concrete-700";
}

export default async function AdminPedidosPage() {
  let orders: Awaited<ReturnType<typeof listAdminOrders>> = [];
  let dbOk = true;
  try {
    orders = await listAdminOrders();
  } catch {
    dbOk = false;
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-meta mb-2">Operação</p>
          <h1 className="font-display text-4xl uppercase tracking-[0.02em]">Pedidos</h1>
          <p className="mt-2 text-sm text-concrete-700">Lista de pedidos com status de pagamento e fulfillment.</p>
        </div>
      </div>

      {!dbOk && (
        <div className="mt-6 border border-warn-600/40 bg-[#FBF6EE] px-4 py-3 text-sm text-concrete-700">
          Banco nǜo conectado. Configure DATABASE_URL e rode migrations/seed.
        </div>
      )}

      <div className="mt-8 overflow-x-auto border border-ink-950 bg-surface">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-ink-950 bg-paper-100 font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-700">
            <tr>
              <th className="px-4 py-3">Pedido</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Pagamento</th>
              <th className="px-4 py-3">Fulfillment</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Criado em</th>
              <th className="px-4 py-3">Ação</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-concrete-700" colSpan={8}>Nenhum pedido encontrado.</td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o.id} className="border-t border-concrete-200 align-top">
                  <td className="px-4 py-3">
                    <div className="font-mono text-[12px] font-medium text-ink-950">{o.number}</div>
                    <div className="mt-1 text-[11px] text-concrete-500">{o.itemsCount} item(ns)</div>
                  </td>
                  <td className="px-4 py-3 text-concrete-700">
                    <div>{o.customerName || "-"}</div>
                    <div className="text-[11px] text-concrete-500">{o.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${badgeClass(o.status)}`}>
                      {ORDER_STATUS_LABELS[o.status as keyof typeof ORDER_STATUS_LABELS] || o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${badgeClass(o.paymentStatus)}`}>
                      {PAYMENT_STATUS_LABELS[o.paymentStatus as keyof typeof PAYMENT_STATUS_LABELS] || o.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${badgeClass(o.shippingStatus)}`}>
                      {SHIPPING_STATUS_LABELS[o.shippingStatus as keyof typeof SHIPPING_STATUS_LABELS] || o.shippingStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px]">{formatBRL(o.totalCents)}</td>
                  <td className="px-4 py-3 text-concrete-700">{o.createdAt.toLocaleString("pt-BR")}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/pedidos/${o.number}`} className="font-mono text-[11px] uppercase tracking-[0.06em] underline underline-offset-4 hover:text-olive-700">
                      Ver
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
