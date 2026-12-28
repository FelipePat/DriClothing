import Link from "next/link";

export const metadata = {
  title: "Carrinho",
  description: "Carrinho DRIL (stub E3)."
};

export default function CarrinhoPage() {
  return (
    <div className="container-store py-10 md:py-14">
      <p className="label-meta mb-2">DRIL / Carrinho</p>
      <h1 className="font-display text-5xl uppercase tracking-[0.02em]">Carrinho</h1>
      <div className="mt-6 max-w-2xl border border-concrete-200 bg-surface p-6 text-sm text-concrete-700">
        <p className="font-medium text-ink-950">Etapa E3 (próxima)</p>
        <p className="mt-2">
          O carrinho completo (itens, quantidade, subtotal, persistência por sessão e revalidação de estoque)
          será implementado no épico E3. Nenhuma cobrança é realizada nesta versão.
        </p>
        <Link href="/catalogo" className="btn-primary mt-5 inline-flex">Voltar ao catálogo</Link>
      </div>
    </div>
  );
}
