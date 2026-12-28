"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  const unauthorized = searchParams.get("error") === "unauthorized";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl
    });

    setLoading(false);

    if (!res || res.error) {
      setError("Credenciais inválidas ou usuário sem permissão.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-paper-50">
      <div className="container-store flex min-h-screen items-center justify-center py-12">
        <div className="w-full max-w-md border border-ink-950 bg-surface p-6 md:p-8">
          <p className="label-meta mb-2">DRIL / Admin</p>
          <h1 className="font-display text-4xl uppercase tracking-[0.02em]">Entrar</h1>
          <p className="mt-3 text-sm text-concrete-700">
            Acesso restrito. Use credenciais de administrador.
          </p>

          {unauthorized && (
            <p className="mt-4 border border-danger-600/30 bg-danger-100 px-3 py-2 text-sm text-danger-600" role="alert">
              Acesso negado. Faça login com uma conta admin.
            </p>
          )}
          {error && (
            <p className="mt-4 border border-danger-600/30 bg-danger-100 px-3 py-2 text-sm text-danger-600" role="alert">
              {error}
            </p>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="label-meta mb-2 block">E-mail</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@dril.local"
              />
            </div>
            <div>
              <label htmlFor="password" className="label-meta mb-2 block">Senha</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="input-field"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? "Entrando..." : "Entrar no admin"}
            </button>
          </form>

          <p className="mt-6 font-mono text-[11px] text-concrete-500">
            Dev seed: ADMIN_SEED_EMAIL / ADMIN_SEED_PASSWORD (.env)
          </p>
        </div>
      </div>
    </div>
  );
}
