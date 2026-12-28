import Link from "next/link";
import { getCart } from "@/modules/cart/actions";
import { CartItems } from "@/components/store/cart-items";
import { formatBRL } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Carrinho",
  description: "Carrinho DRIL."
};

export default async function CarrinhoPage() {
  const cart = await getCart();
  const hasIssues = cart.items.some((i) => i.issue);

  return (
    <div className="container-store py-10 md:py-14">
      <p className="label-meta mb-2">DRIL / Carrinho</p>
      <h1 className="font-display text-5xl uppercase tracking-[0.02em]">Carrinho</h1>

      {cart.items.length === 0 ? (
        <div className="mt-6 max-w-2xl border border-concrete-200 bg-surface p-6 text-sm text-concrete-700">
          <p className="font-medium text-ink-950">Seu carrinho está vazio.</p>
          <p className="mt-2">Escolha uma peça no catálogo e adicione o tamanho.</p>
          <Link href="/catalogo" className="btn-primary mt-5 inline-flex">Ver catálogo</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
          <div>
            <CartItems items={cart.items} />
            <div className="mt-4">
              <Link href="/catalogo" className="font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-700 underline underline-offset-4 hover:text-olive-700">
                Continuar comprando
              </Link>
            </div>
          </div>

          <aside className="border border-ink-950 bg-surface p-6">
            <p className="label-meta mb-4">Resumo</p>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-concrete-700">Subtotal ({cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "itens"})</span>
                <span className="font-mono">{formatBRL(cart.subtotalCents)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-concrete-700">Frete</span>
                <span className="text-concrete-500">Calculado no checkout</span>
              </div>
              <div className="border-t border-concrete-200 pt-3 flex items-center justify-between gap-4">
                <span className="font-medium text-ink-950">Total</span>
                <span className="font-mono text-lg">{formatBRL(cart.subtotalCents)}</span>
              </div>
            </div>

            {hasIssues && (
              <p className="mt-4 border border-danger-600/30 bg-danger-100 px-3 py-2 text-xs text-danger-600">
                Há itens indisponíveis ou com estoque insuficiente. Ajuste o carrinho antes de seguir.
              </p>
            )}

            <Link
              href={hasIssues ? "/carrinho" : "/checkout"}
              aria-disabled={hasIssues}
              className={`btn-primary mt-6 w-full ${hasIssues ? "pointer-events-none opacity-50" : ""}`}
            >
              Ir para o checkout
            </Link>
            <p className="mt-3 text-[11px] text-concrete-500">
              Pagamento sandbox (Mercado Pago) quando configurado. Sem cobrança real nesta versão de teste.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
