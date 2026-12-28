import Link from "next/link";

const navItems = [
  { href: "/catalogo", label: "Catálogo" },
  { href: "/catalogo?categoria=camisetas", label: "Camisetas" },
  { href: "/carrinho", label: "Carrinho" }
];

export function StoreHeader() {
  return (
    <header className="border-b border-ink-950 bg-paper-50">
      <div className="container-store flex min-h-[72px] items-center justify-between gap-4 py-4">
        <Link href="/" className="font-display text-3xl uppercase tracking-[0.04em] text-ink-950">
          DRIL
        </Link>
        <nav aria-label="Navegação principal" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-950 hover:text-olive-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <Link
            href="/carrinho"
            className="font-mono text-[12px] uppercase tracking-[0.08em] text-ink-950 hover:text-olive-700"
          >
            Carrinho
          </Link>
          <span className="hidden font-mono text-[12px] uppercase tracking-[0.08em] text-concrete-700 sm:inline">
            Curitiba / BR
          </span>
          <Link
            href="/admin/login"
            className="border border-ink-950 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink-950 hover:text-paper-50"
          >
            Admin
          </Link>
        </div>
      </div>
      <nav aria-label="Navegação mobile" className="container-store flex gap-4 border-t border-concrete-200 py-3 md:hidden">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href} className="font-mono text-[11px] uppercase tracking-[0.08em]">
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
