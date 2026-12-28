# DRIL Clothing

Loja virtual própria da marca **DRIL** (streetwear), com identidade visual autoral brutalista/editorial de rua.

> Status: **E1 (Fundação) em implementação**. Loja não publicada. Sem integração real em produção.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS (tokens DRIL)
- Prisma + PostgreSQL
- NextAuth (credentials) + RBAC (`ADMIN`/`CUSTOMER`)
- Vitest (testes unitários)

## Estrutura

```text
src/
  app/                 # rotas (loja + admin)
  components/          # ui/store/admin
  config/              # regras de frete (MVP)
  lib/                 # prisma/env/utils
  modules/             # catalog/auth (base)
  server/              # auth options
prisma/
  schema.prisma
  seed.ts
tests/
  unit/
public/
  placeholders/
docs/                  # briefing, arquitetura, design, QA
```

## Pré-requisitos

- Node.js 20+
- npm
- PostgreSQL local ou gerenciado (para DB real)

## Setup local

1. Instale dependências:

```powershell
npm install
```

2. Crie o `.env` local (não versionar) a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

3. Configure no `.env` no mínimo:
- `DATABASE_URL` (PostgreSQL)
- `NEXTAUTH_SECRET` (segredo forte)
- `NEXTAUTH_URL=http://localhost:3000`
- `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` (seed do admin dev)

4. Gere o client Prisma e aplique migrations:

```powershell
npm run db:generate
npm run db:migrate -- --name init
```

> Se o banco ainda não existir, crie-o antes (ex.: `createdb driclothing` no Postgres local).

5. Rode o seed (admin + catálogo placeholder + regras base):

```powershell
npm run db:seed
```

6. Suba o app:

```powershell
npm run dev
```

Acesse:
- Loja: http://localhost:3000
- Catálogo: http://localhost:3000/catalogo
- Admin login: http://localhost:3000/admin/login
- Admin dashboard: http://localhost:3000/admin

## Comandos

| Ação | Comando |
|---|---|
| Dev | `npm run dev` |
| Build | `npm run build` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Testes | `npm test` |
| Prisma generate | `npm run db:generate` |
| Migration dev | `npm run db:migrate -- --name <nome>` |
| Seed | `npm run db:seed` |

## Sem banco configurado

- As páginas da loja usam fallback placeholder quando o DB não está acessível (para não quebrar a UI).
- Admin/dashboard mostra aviso de DB não conectado.
- Auth, RBAC e persistência real exigem `DATABASE_URL` válido + migration + seed.

## Regras importantes

- **Sem segredos no Git**: `.env` fica local. Use `.env.example`.
- **Sem push** sem confirmação explícita do dono.
- **Artes finais**: placeholders `ARTE DO DONO — PLACEHOLDER`.
- Preços do seed são fictícios (desenvolvimento).
- Motoboy MVP (provisório): Z1 Centro/Cívico R$15, Z2 Curitiba R$20, Z3 RM R$28.

## Documentação

- Plano: `PLANO.md`
- Arquitetura: `docs/ARQUITETURA.md`
- Briefing: `docs/BRIEFING.md`
- Design: `docs/design/`
