import Link from "next/link";

export function StoreFooter() {
  return (
    <footer className="border-t border-ink-950 bg-paper-100">
      <div className="container-store grid gap-8 py-10 md:grid-cols-4">
        <div>
          <p className="font-display text-2xl uppercase tracking-[0.04em]">DRIL</p>
          <p className="mt-3 max-w-xs text-sm text-concrete-700">
            Streetwear autoral. Brutalista de rua. Arte do dono no centro.
          </p>
        </div>
        <div>
          <p className="label-meta mb-3">Operação</p>
          <ul className="space-y-2 text-sm text-concrete-700">
            <li>Curitiba e Região Metropolitana (motoboy)</li>
            <li>Envio por Correios/Sedex (Melhor Envio)</li>
            <li>Pagamento: Mercado Pago (em integração)</li>
          </ul>
        </div>
        <div>
          <p className="label-meta mb-3">Institucional</p>
          <ul className="space-y-2 text-sm text-concrete-700">
            <li><Link href="/trocas" className="hover:text-ink-950 underline underline-offset-4">Trocas e devoluções</Link></li>
            <li><Link href="/privacidade" className="hover:text-ink-950 underline underline-offset-4">Privacidade</Link></li>
            <li><Link href="/termos" className="hover:text-ink-950 underline underline-offset-4">Termos de uso</Link></li>
            <li><Link href="/contato" className="hover:text-ink-950 underline underline-offset-4">Contato</Link></li>
          </ul>
        </div>
        <div>
          <p className="label-meta mb-3">Info</p>
          <p className="text-sm text-concrete-700">
            MVP em desenvolvimento. Preços e produtos de seed são placeholders.
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.06em] text-concrete-500">
            © {new Date().getFullYear()} DRIL Clothing
          </p>
        </div>
      </div>
    </footer>
  );
}
