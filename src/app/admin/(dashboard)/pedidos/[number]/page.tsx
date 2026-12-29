import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminOrderByNumber } from "@/modules/orders/queries";
import { formatBRL } from "@/lib/utils";
import {
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  SHIPPING_STATUS_LABELS,
  allowedOrderTransitions,
  allowedShippingTransitions
} from "@/modules/orders/service";
import { updateOrderStatusAction, updateOrderShippingStatusAction } from "@/modules/admin/actions";
import { ActionForm } from "@/components/admin/action-form";

export const dynamic = "force-dynamic";

type Props = { params: { number: string } };

function formatDate(d: Date | null | undefined): string {
  if (!d) return "-";
  return d.toLocaleString("pt-BR");
}

function statusBadge(status: string, labels: Record<string, string>): { label: string; className: string } {
  const label = labels[status] || status;
  let className = "border-concrete-300 text-concrete-700";
  if (status === "PAID" || status === "DELIVERED") className = "border-olive-700 text-olive-700";
  if (status === "CANCELED" || status === "FAILED" || status === "REFUNDED" || status === "CHARGEBACK") className = "border-danger-600 text-danger-600";
  if (status === "PENDING_PAYMENT" || status === "PENDING") className = "border-warn-600 text-warn-600";
  return { label, className };
}

export default async function AdminPedidoDetalhePage({ params }: Props) {
  const order = await getAdminOrderByNumber(params.number).catch(() => null);
  if (!order) notFound();

  const snap = (order.addressSnapshot as Record<string, unknown> | null) ?? {};
  const get = (k: string) => (typeof snap[k] === "string" ? (snap[k] as string) : "-");

  const orderBadge = statusBadge(order.status, ORDER_STATUS_LABELS as Record<string, string>);
  const payBadge = statusBadge(order.paymentStatus, PAYMENT_STATUS_LABELS as Record<string, string>);
  const shipBadge = statusBadge(order.shippingStatus, SHIPPING_STATUS_LABELS as Record<string, string>);

  const nextOrderStatuses = allowedOrderTransitions(order.status);
  const nextShippingStatuses = allowedShippingTransitions(order.shippingStatus);
  const orderNumber = order.number;

  async function updateStatus(prev: { ok: boolean; message: string }, fd: FormData) {
    "use server";
    return updateOrderStatusAction(orderNumber, prev, fd);
  }
  async function updateShipping(prev: { ok: boolean; message: string }, fd: FormData) {
    "use server";
    return updateOrderShippingStatusAction(orderNumber, prev, fd);
  }

  return (
    <div>
      <Link href="/admin/pedidos" className="label-meta inline-block mb-4 hover:text-olive-700">← Pedidos</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label-meta mb-2">Pedido</p>
          <h1 className="font-display text-4xl uppercase tracking-[0.02em]">{order.number}</h1>
          <p className="mt-2 text-sm text-concrete-700">Criado em {formatDate(order.createdAt)} · Atualizado em {formatDate(order.updatedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`inline-block border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] ${orderBadge.className}`}>Pedido: {orderBadge.label}</span>
          <span className={`inline-block border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] ${payBadge.className}`}>Pagamento: {payBadge.label}</span>
          <span className={`inline-block border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] ${shipBadge.className}`}>Fulfillment: {shipBadge.label}</span>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="border border-ink-950 bg-surface p-5">
            <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Itens</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-concrete-200 font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-700">
                  <tr>
                    <th className="py-2 pr-3">Produto</th>
                    <th className="py-2 pr-3">SKU / Tam.</th>
                    <th className="py-2 pr-3">Qtd</th>
                    <th className="py-2 pr-3">Unit.</th>
                    <th className="py-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((it) => (
                    <tr key={it.id} className="border-t border-concrete-100 align-top">
                      <td className="py-3 pr-3">
                        <div className="font-medium text-ink-950">{it.productName}</div>
                        {it.variantId ? <div className="text-[11px] text-concrete-500 font-mono">{it.variantId}</div> : <div className="text-[11px] text-concrete-500">variante removida</div>}
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px] text-concrete-700">{it.variantSku} / {it.variantSize}{it.variantColor ? ` / ${it.variantColor}` : ""}</td>
                      <td className="py-3 pr-3">{it.quantity}</td>
                      <td className="py-3 pr-3 font-mono text-[12px]">{formatBRL(it.unitPriceCents)}</td>
                      <td className="py-3 font-mono text-[12px]">{formatBRL(it.lineTotalCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 border-t border-concrete-200 pt-4 text-sm">
              <div className="flex justify-between py-1"><span className="text-concrete-700">Subtotal</span><span className="font-mono">{formatBRL(order.subtotalCents)}</span></div>
              <div className="flex justify-between py-1"><span className="text-concrete-700">Frete</span><span className="font-mono">{formatBRL(order.shippingCents)}</span></div>
              <div className="flex justify-between py-1"><span className="text-concrete-700">Desconto</span><span className="font-mono">- {formatBRL(order.discountCents)}</span></div>
              <div className="flex justify-between border-t border-concrete-200 pt-2 mt-2 font-semibold"><span>Total</span><span className="font-mono">{formatBRL(order.totalCents)}</span></div>
            </div>
          </section>

          <section className="border border-concrete-200 bg-surface p-5">
            <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Pagamentos / transações</h2>
            {order.payments.length === 0 ? (
              <p className="mt-3 text-sm text-concrete-700">Nenhuma transação registrada.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {order.payments.map((p) => (
                  <div key={p.id} className="border border-concrete-200 p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] uppercase">{p.provider} · {p.method || "-"}</span>
                      <span className="font-mono text-[11px]">{p.status}</span>
                    </div>
                    <div className="mt-2 grid gap-2 text-[12px] text-concrete-700 sm:grid-cols-2">
                      <div><span className="text-concrete-500">Provider payment id:</span> <span className="font-mono break-all">{p.providerPaymentId || "-"}</span></div>
                      <div><span className="text-concrete-500">Valor:</span> <span className="font-mono">{formatBRL(p.amountCents)}</span></div>
                      <div><span className="text-concrete-500">Status bruto:</span> <span className="font-mono">{p.rawStatus || "-"}</span></div>
                      <div><span className="text-concrete-500">Criado:</span> {formatDate(p.createdAt)}</div>
                    </div>
                    {p.errorMessage ? <p className="mt-2 text-xs text-danger-600">Erro: {p.errorMessage}</p> : null}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border border-concrete-200 bg-surface p-5">
            <h2 className="font-body text-lg font-semibold uppercase tracking-[0.02em]">Movimentos de estoque (pedido)</h2>
            {order.inventoryMovements.length === 0 ? (
              <p className="mt-3 text-sm text-concrete-700">Nenhum movimento vinculado.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="border-b border-concrete-200 font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-700">
                    <tr><th className="py-2 pr-3">Quando</th><th className="py-2 pr-3">Variante</th><th className="py-2 pr-3">Delta</th><th className="py-2 pr-3">Motivo</th><th className="py-2">Nota</th></tr>
                  </thead>
                  <tbody>
                    {order.inventoryMovements.map((m) => (
                      <tr key={m.id} className="border-t border-concrete-100">
                        <td className="py-2 pr-3 text-concrete-700">{formatDate(m.createdAt)}</td>
                        <td className="py-2 pr-3 font-mono text-[11px]">{m.variant?.sku || m.variantId} {m.variant?.size ? `(${m.variant.size})` : ""}</td>
                        <td className={`py-2 pr-3 font-mono ${m.delta < 0 ? "text-danger-600" : "text-olive-700"}`}>{m.delta > 0 ? `+${m.delta}` : m.delta}</td>
                        <td className="py-2 pr-3 font-mono text-[11px]">{m.reason}</td>
                        <td className="py-2 text-concrete-700">{m.note || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="border border-concrete-200 bg-surface p-5">
            <h2 className="font-body text-base font-semibold uppercase tracking-[0.02em]">Cliente / entrega</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div><dt className="text-concrete-500">Nome</dt><dd>{get("fullName")}</dd></div>
              <div><dt className="text-concrete-500">E-mail</dt><dd className="break-all">{order.email}</dd></div>
              <div><dt className="text-concrete-500">Telefone</dt><dd>{order.phone || get("phone")}</dd></div>
              <div><dt className="text-concrete-500">Documento</dt><dd>{get("document")}</dd></div>
              <div className="pt-2 border-t border-concrete-100">
                <dt className="text-concrete-500">Endereço</dt>
                <dd className="mt-1 text-concrete-700">
                  {get("street")}, {get("number")}{get("complement") !== "-" ? ` - ${get("complement")}` : ""}<br />
                  {get("district")} - {get("city")}/{get("state")}<br />
                  CEP {get("cep")} · {get("country")}
                </dd>
              </div>
              <div className="pt-2 border-t border-concrete-100">
                <dt className="text-concrete-500">Frete</dt>
                <dd className="text-concrete-700">{order.shippingMethod || "-"} {order.shippingZone ? `· zona ${order.shippingZone}` : ""} {order.shippingEtaDays ? `· ${order.shippingEtaDays} dia(s)` : ""}</dd>
              </div>
            </dl>
          </section>

          <section className="border border-ink-950 bg-surface p-5">
            <h2 className="font-body text-base font-semibold uppercase tracking-[0.02em]">Atualizar status do pedido</h2>
            <p className="mt-2 text-xs text-concrete-500">Transições validadas no servidor. Marcar como PAGO exige paymentStatus=PAID.</p>
            <div className="mt-4">
              {nextOrderStatuses.length === 0 ? (
                <p className="text-sm text-concrete-700">Nenhuma transição disponível a partir de <span className="font-mono">{order.status}</span>.</p>
              ) : (
                <ActionForm action={updateStatus} submitLabel="Atualizar status" pendingLabel="Atualizando...">
                  <label htmlFor="status" className="label-meta mb-2 block">Novo status</label>
                  <select id="status" name="status" className="input-field" defaultValue={nextOrderStatuses[0]}>
                    {nextOrderStatuses.map((s) => (
                      <option key={s} value={s}>{s} — {ORDER_STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                  <div className="mt-3">
                    <label htmlFor="notesInternal" className="label-meta mb-2 block">Nota interna (opcional)</label>
                    <textarea id="notesInternal" name="notesInternal" rows={3} className="input-field" defaultValue={order.notesInternal || ""} />
                  </div>
                </ActionForm>
              )}
            </div>
          </section>

          <section className="border border-concrete-200 bg-surface p-5">
            <h2 className="font-body text-base font-semibold uppercase tracking-[0.02em]">Fulfillment / envio</h2>
            <p className="mt-2 text-xs text-concrete-500">Status logístico separado do status do pedido.</p>
            <div className="mt-4">
              {nextShippingStatuses.length === 0 ? (
                <p className="text-sm text-concrete-700">Nenhuma transição disponível a partir de <span className="font-mono">{order.shippingStatus}</span>.</p>
              ) : (
                <ActionForm action={updateShipping} submitLabel="Atualizar fulfillment" pendingLabel="Atualizando...">
                  <label htmlFor="shippingStatus" className="label-meta mb-2 block">Novo fulfillment</label>
                  <select id="shippingStatus" name="shippingStatus" className="input-field" defaultValue={nextShippingStatuses[0]}>
                    {nextShippingStatuses.map((s) => (
                      <option key={s} value={s}>{s} — {SHIPPING_STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </ActionForm>
              )}
            </div>
          </section>

          <section className="border border-concrete-200 bg-paper-50 p-4 text-xs text-concrete-600">
            <p className="font-mono uppercase tracking-[0.06em] mb-2">Auditoria</p>
            <p>Payment provider: {order.paymentProvider || "-"}</p>
            <p>Payment reference: <span className="font-mono break-all">{order.paymentReference || "-"}</span></p>
            <p>Order ID: <span className="font-mono break-all">{order.id}</span></p>
          </section>
        </div>
      </div>
    </div>
  );
}
