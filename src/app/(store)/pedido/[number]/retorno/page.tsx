import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderByNumber } from "@/modules/orders/service";
import { formatBRL } from "@/lib/utils";
import { MockPaymentControls } from "@/components/store/mock-payment-controls";

export const dynamic = "force-dynamic";

type Props = {
  params: { number: string };
  searchParams?: { payment?: string; payment_id?: string; status?: string; collection_status?: string; provider_payment_id?: string };
};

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

export default async function PedidoRetornoPage({ params, searchParams }: Props) {
  const order = await getOrderByNumber(params.number).catch(() => null);
  if (!order) notFound();

  const paymentParam = searchParams?.payment;
  const mpStatus = searchParams?.status || searchParams?.collection_status;

  return (
    <div className="container-store py-10 md:py-14">
      <p className="label-meta mb-2">DRIL / Pagamento</p>
      <h1 className="font-display text-5xl uppercase tracking-[0.02em]">Retorno do pagamento</h1>

      <div className="mt-6 max-w-2xl space-y-4">
        <div className="border border-concrete-200 bg-surface p-5">
          <p className="label-meta mb-1">Pedido</p>
          <p className="font-mono text-lg">{order.number}</p>
          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-concrete-500">Status do pagamento</p>
              <p className="font-medium">{paymentLabel(order.paymentStatus)}</p>
            </div>
            <div>
              <p className="text-concrete-500">Total</p>
              <p className="font-mono">{formatBRL(order.totalCents)}</p>
            </div>
            <div>
              <p className="text-concrete-500">Provedor</p>
              <p>{order.paymentProvider || "-"}</p>
            </div>
            <div>
              <p className="text-concrete-500">Referência</p>
              <p className="font-mono text-xs break-all">{order.paymentReference || "-"}</p>
            </div>
          </div>
        </div>

        {paymentParam === "success" && order.paymentStatus !== "PAID" && (
          <div className="border border-concrete-200 bg-paper-50 p-4 text-sm text-concrete-700">
            O Mercado Pago indicou retorno de sucesso. A confirmação final depende do webhook/consulta e pode levar alguns instantes.
            {mpStatus ? <p className="mt-1 text-xs text-concrete-500">Status MP (retorno): {mpStatus}</p> : null}
          </div>
        )}
        {paymentParam === "failure" && (
          <div className="border border-danger-600/30 bg-danger-100 p-4 text-sm text-danger-600">
            O pagamento não foi concluído. Você pode tentar novamente pelo Mercado Pago ou revisar os dados.
          </div>
        )}
        {paymentParam === "pending" && (
          <div className="border border-concrete-200 bg-paper-50 p-4 text-sm text-concrete-700">
            Pagamento pendente. Assim que for confirmado, o status do pedido será atualizado.
          </div>
        )}

        {order.paymentProvider === "MOCK" && order.paymentStatus !== "PAID" && (
          <div className="border border-ink-950 bg-surface p-5">
            <p className="label-meta mb-2">Modo mock (sem credenciais MP)</p>
            <p className="text-sm text-concrete-700 mb-4">
              Nenhum pagamento real foi cobrado. Para testar o fluxo, simule o resultado do pagamento.
            </p>
            <MockPaymentControls orderNumber={order.number} />
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link href={`/pedido/${order.number}`} className="btn-primary">Ver pedido</Link>
          <Link href="/catalogo" className="btn-secondary">Voltar ao catálogo</Link>
        </div>
      </div>
    </div>
  );
}
