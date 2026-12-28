import Link from "next/link";
import { redirect } from "next/navigation";
import { getCart } from "@/modules/cart/actions";
import { CheckoutForm } from "@/components/store/checkout-form";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
  description: "Finalizar pedido DRIL."
};

export default async function CheckoutPage() {
  const cart = await getCart();
  if (cart.items.length === 0) {
    redirect("/carrinho");
  }

  const hasIssues = cart.items.some((i) => i.issue);

  return (
    <div className="container-store py-10 md:py-14">
      <p className="label-meta mb-2">DRIL / Checkout</p>
      <h1 className="font-display text-5xl uppercase tracking-[0.02em]">Checkout</h1>

      {hasIssues ? (
        <div className="mt-6 max-w-2xl border border-danger-600/30 bg-danger-100 p-6 text-sm text-danger-600">
          <p className="font-medium">Seu carrinho tem itens indisponíveis.</p>
          <p className="mt-2">Ajuste as quantidades antes de finalizar.</p>
          <Link href="/carrinho" className="btn-secondary mt-4 inline-flex">Voltar ao carrinho</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
          <CheckoutForm />
          <aside className="border border-ink-950 bg-surface p-6">
            <p className="label-meta mb-4">Resumo do pedido</p>
            <ul className="space-y-3 text-sm">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 border-b border-concrete-100 pb-3">
                  <div>
                    <p className="font-medium text-ink-950">{item.name}</p>
                    <p className="text-xs text-concrete-700">Tam. {item.size} · Qtd {item.quantity}</p>
                  </div>
                  <span className="font-mono text-sm">{formatBRL(item.lineTotalCents)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-concrete-700">Subtotal</span>
                <span className="font-mono">{formatBRL(cart.subtotalCents)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-concrete-700">Frete</span>
                <span className="text-concrete-500" id="checkout-freight-summary">Selecione no formulário</span>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-concrete-200 pt-3">
                <span className="font-medium text-ink-950">Total</span>
                <span className="font-mono text-lg" id="checkout-total-summary">{formatBRL(cart.subtotalCents)}</span>
              </div>
            </div>
            <p className="mt-4 text-[11px] text-concrete-500">
              O total final é confirmado no servidor antes de criar o pedido.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
