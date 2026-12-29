"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const nav = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/categorias", label: "Categorias" },
  { href: "/admin/colecoes", label: "Coleções" }
];

export function AdminShell({ children, userEmail }: { children: React.ReactNode; userEmail: string }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-paper-50">
      <header className="border-b border-ink-950 bg-surface">
        <div className="mx-auto flex max-w-admin items-center justify-between gap-4 px-4 py-4 md:px-6">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="font-display text-2xl uppercase tracking-[0.04em]">
              DRIL <span className="font-mono text-xs tracking-[0.08em] text-concrete-500">Admin</span>
            </Link>
            <nav className="hidden items-center gap-4 md:flex" aria-label="Admin">
              {nav.map((item) => {
                const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`font-mono text-[12px] uppercase tracking-[0.08em] ${active ? "text-ink-950 underline underline-offset-4" : "text-concrete-700 hover:text-ink-950"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-concrete-500 md:inline">{userEmail}</span>
            <Link href="/" className="font-mono text-[11px] uppercase tracking-[0.08em] text-concrete-700 hover:text-ink-950">
              Ver loja
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="border border-ink-950 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] hover:bg-ink-950 hover:text-paper-50"
            >
              Sair
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-admin gap-4 overflow-x-auto border-t border-concrete-200 px-4 py-3 md:hidden" aria-label="Admin mobile">
          {nav.map((item) => {
            const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className={`whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.08em] ${active ? "text-ink-950 underline underline-offset-4" : "text-concrete-700"}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-admin px-4 py-8 md:px-6">{children}</main>
    </div>
  );
}
