import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByNumber } from "@/modules/orders/service";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: { number: string }; searchParams?: { created?: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Pedido ${params.number}`, description: "Confirmação de pedido DRIL." };
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    DRAFT: "Rascunho",
    PENDING_PAYMENT: "Aguardando pagamento",
    PAID: "Pago",
    PROCESSING: "Em separação",
    SHIPPED: "Enviado",
    DELIVERED: "Entregue",
    CANCELED: "Cancelado",
    REFUNDED: "Reembolsado"
  };
  return map[status] ?? status;
}

function paymentLabel(status: string): string {
  const map: Record<string, string> = {
    PENDING: "Pendente",
    AUTHORIZED: "Autorizado",
    PAID: "Pago",
    FAILED: "Falhou",
    REFUNDED: "Reembolsado",
    CHARGEBACK: "Chargeback"
  };
  return map[status] ?? status;
}

export default async function PedidoPage({ params, searchParams }: Props) {
  const order = await getOrderByNumber(params.number).catch(() => null);
  if (!order) notFound();

  const addr = (order.addressSnapshot ?? {}) as Record<string, string>;
  const created = searchParams?.created === "1";

  return (
    <div className="container-store py-10 md:py-14">
      <p className="label-meta mb-2">DRIL / Pedido</p>
      <h1 className="font-display text-5xl uppercase tracking-[0.02em]">Pedido confirmado</h1>
      {created && (
        <div className="mt-4 border border-success-600/30 bg-success-100 px-4 py-3 text-sm text-ink-950">
          Pedido criado. Acompanhe o status do pagamento abaixo.
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="border border-concrete-200 bg-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="label-meta mb-1">Número</p>
                <p className="font-mono text-lg">{order.number}</p>
              </div>
              <div>
                <p className="label-meta mb-1">Status do pedido</p>
                <p className="text-sm font-medium">{statusLabel(order.status)}</p>
              </div>
              <div>
                <p className="label-meta mb-1">Pagamento</p>
                <p className="text-sm font-medium">{paymentLabel(order.paymentStatus)}</p>
              </div>
            </div>
          </section>

          <section className="border border-concrete-200 bg-surface p-5">
            <h2 className="label-meta mb-4">Itens</h2>
            <ul className="space-y-3">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 border-b border-concrete-100 pb-3 text-sm">
                  <div>
                    <p className="font-medium text-ink-950">{item.productName}</p>
                    <p className="text-xs text-concrete-700">
                      Tam. {item.variantSize} · Qtd {item.quantity} · {formatBRL(item.unitPriceCents)} un.
                    </p>
                    <p className="text-[11px] text-concrete-500">SKU: {item.variantSku}</p>
                  </div>
                  <span className="font-mono">{formatBRL(item.lineTotalCents)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border border-concrete-200 bg-surface p-5">
            <h2 className="label-meta mb-4">Entrega</h2>
            <div className="text-sm text-concrete-700 space-y-1">
              <p><span className="text-concrete-500">Nome:</span> {addr.fullName || "-"}</p>
              <p><span className="text-concrete-500">E-mail:</span> {order.email}</p>
              <p><span className="text-concrete-500">Telefone:</span> {order.phone || "-"}</p>
              <p><span className="text-concrete-500">Endereço:</span> {addr.street || "-"}, {addr.number || ""} {addr.complement ? `- ${addr.complement}` : ""}</p>
              <p><span className="text-concrete-500">Bairro/Cidade:</span> {addr.district || "-"} - {addr.city || "-"}/{addr.state || "-"}</p>
              <p><span className="text-concrete-500">CEP:</span> {addr.cep || "-"}</p>
              <p><span className="text-concrete-500">Frete:</span> {order.shippingMethod || "-"} {order.shippingZone ? `(${order.shippingZone})` : ""}</p>
            </div>
          </section>
        </div>

        <aside className="border border-ink-950 bg-surface p-6 h-fit">
          <p className="label-meta mb-4">Total</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between gap-4"><span className="text-concrete-700">Subtotal</span><span className="font-mono">{formatBRL(order.subtotalCents)}</span></div>
            <div className="flex justify-between gap-4"><span className="text-concrete-700">Frete</span><span className="font-mono">{formatBRL(order.shippingCents)}</span></div>
            {order.discountCents > 0 && <div className="flex justify-between gap-4"><span className="text-concrete-700">Desconto</span><span className="font-mono">- {formatBRL(order.discountCents)}</span></div>}
            <div className="flex justify-between gap-4 border-t border-concrete-200 pt-3"><span className="font-medium">Total</span><span className="font-mono text-lg">{formatBRL(order.totalCents)}</span></div>
          </div>

          {order.paymentStatus === "PENDING" && (
            <div className="mt-6 border border-concrete-200 bg-paper-50 p-3 text-xs text-concrete-700">
              <p className="font-medium text-ink-950">Aguardando pagamento</p>
              <p className="mt-1">Se você foi redirecionado ao Mercado Pago, conclua o pagamento lá. Em modo mock (sem token), use a página de retorno para simular.</p>
              <Link href={`/pedido/${order.number}/retorno?payment=pending`} className="mt-3 inline-block font-mono uppercase tracking-[0.06em] underline underline-offset-4">
                Ver página de retorno
              </Link>
            </div>
          )}
          {order.paymentStatus === "PAID" && (
            <div className="mt-6 border border-success-600/30 bg-success-100 p-3 text-xs text-ink-950">
              Pagamento confirmado.
            </div>
          )}
          {order.paymentStatus === "FAILED" && (
            <div className="mt-6 border border-danger-600/30 bg-danger-100 p-3 text-xs text-danger-600">
              Pagamento falhou ou foi cancelado.
            </div>
          )}

          <Link href="/catalogo" className="btn-secondary mt-6 w-full">Voltar ao catálogo</Link>
        </aside>
      </div>
    </div>
  );
}
