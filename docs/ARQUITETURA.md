# Arquitetura (Proposta) — DRIL Clothing

> Status: APROVADA (base) — 2026-12-28. Ajustes de detalhe podem virar ADR em `docs/`.
> Data: 2026-12-28.

## Objetivo arquitetural
Construir uma loja própria, operável comercialmente, com identidade visual autoral, sem depender de scaffold proprietário, com complexidade proporcional ao estágio (pré-investimento).

## Decisão recomendada (stack)

| Camada | Escolha recomendada | Justificativa |
|---|---|---|
| App | **Next.js (App Router) + TypeScript** | SSR/SSG/ISR para SEO e performance, 1 codebase (store + admin), ecossistema maduro, deploy simples (Vercel/Node/Docker) |
| UI | **Tailwind CSS + componentes próprios** (Radix/shadcn só onde acelerar acessibilidade) | Controle visual total (anti-template); tokens do design system DRIL |
| Banco | **PostgreSQL** (Neon/Supabase Postgres/RDS no deploy) | Relacional, transacional, adequado a pedidos/estoque/pagamentos |
| ORM/migrations | **Prisma** (ou Drizzle) + migrations versionadas no repo | Tipagem, migrations auditáveis, sem dependência de UI de terceiros |
| Auth | **Auth.js (NextAuth) / Lucia-style simples** com credenciais + recuperação de senha; RBAC (`customer`, `admin`) | Controle próprio, sem lock-in; admin separado por permissão |
| Storage de mídia | **S3-compatible** (Cloudflare R2 / S3 / Supabase Storage) via adaptador | Imagens de produto fora do Git; troca de provedor sem refatorar |
| Pagamentos | **Adapter Mercado Pago** (Pix/cartão; sandbox primeiro) | Escolha aprovada; interface interna permite trocar provider |
| Frete | **Adapter Correios/Sedex + motoboy Curitiba/região + tabela por CEP/faixa** | Escolha aprovada; regras por zona/localidade; fallback manual |
| E-mail | **Adapter** (Resend/SES/SMTP) | Transacionais (confirmação, reset, pedido) |
| Busca/analytics | MVP: busca SQL + eventos internos; depois PostHog/GA4/Plausible | Sem custo inicial obrigatório |
| Testes | **Vitest** (unit/domain) + **Playwright** (e2e smoke) + lint/typecheck | Confiança mínima antes de publicar |

### Alternativa B (mais simples, menor custo)
- **MedusaJS** (backend commerce) + storefront Next.js: ganha modelo de e-commerce pronto, mas adiciona curva/config/infra.
- Recomendação: só se o escopo operacional crescer (multi-estoque, promos complexas, multi-região). Para MVP DRIL, **Next.js monólito modular** é mais simples de manter.

### Alternativa C (não recomendada agora)
- Manter TanStack Start + Supabase Lovable: rápido para protótipo, mas mantém acoplamento e dívidas do diagnóstico.

## Princípios
- **Monólito modular** (não microserviços): módulos `catalog`, `cart`, `checkout`, `orders`, `customers`, `admin`, `content`, `integrations`.
- **Domínio no servidor**: preço/estoque/desconto calculados no backend; cliente não é fonte de verdade.
- **Integrações por interface**: `PaymentProvider`, `ShippingProvider`, `EmailProvider`, `StorageProvider`, `FiscalProvider` (noop no MVP).
- **Sem segredos no Git**: `.env.example` versionado; `.env` ignorado.
- **Imagens de produto como metadados**: URL/chave no banco; arquivo no storage; placeholders locais só para dev.
- **Migrations versionadas** no repositório.

## Modelo de domínio (MVP)
- `users` (id, name, email, password_hash, role, created_at)
- `customers` (user_id, phone, cpf nullable, default_address_id)
- `addresses` (customer_id, cep, street, number, complement, district, city, state)
- `categories` / `collections` / `collection_products`
- `products` (id, slug, name, description, category_id, status, seo_title, seo_description)
- `product_images` (product_id, url, alt, position)
- `product_variants` (product_id, sku, size, color, price_cents, compare_at_cents, stock_qty, active)
- `carts` / `cart_items`
- `orders` (number, customer_id, status, subtotal_cents, discount_cents, shipping_cents, total_cents, payment_status, shipping_status)
- `order_items` (snapshot de preço/nome/sku/variant)
- `coupons` (code, type, value, min_total, expires_at, usage_limit)
- `inventory_movements` (variant_id, delta, reason, order_id)
- `webhook_events` (provider, event_id, payload_hash, processed_at) — idempotência

## Ambientes
- `dev` local (SQLite opcional só para spike NÃO recomendado; preferir Postgres local/docker ou Neon dev).
- `staging` (homologação): banco/storage/provider sandbox.
- `prod`: chaves reais, backups, logs, alertas.

## Segurança mínima
- Senhas com hash forte (argon2/bcrypt).
- RBAC no admin.
- CSRF/sessão segura.
- Validação server-side (Zod).
- Rate limit em auth/checkout/webhooks.
- Webhooks com verificação de assinatura + idempotência.
- Logs sem dados sensíveis/cartão.

## Estrutura inicial proposta (repo DriClothing)

```text
DriClothing/
  README.md
  AGENTS.md
  PLANO.md
  .env.example
  .gitignore
  docs/
    BRIEFING.md
    ARQUITETURA.md
    DIAGNOSTICO-REFERENCIAS.md
    design/
      IDENTIDADE-VISUAL.md
      DESIGN-SYSTEM.md
      WIREFRAMES.md
    qa/
      PLANO-DE-TESTES.md
  src/
    app/                  # rotas (store + admin)
    modules/
      catalog/
      cart/
      checkout/
      orders/
      customers/
      auth/
      admin/
      integrations/
        payments/
        shipping/
        email/
        storage/
    components/
      ui/
      store/
      admin/
    lib/
    server/
  prisma/ (ou drizzle/)
    schema.*
    migrations/
  public/
    placeholders/
  tests/
    unit/
    e2e/
```

## Observação
Estrutura final pode ser ajustada após aprovação da stack. Não criar código de loja antes da aprovação.
