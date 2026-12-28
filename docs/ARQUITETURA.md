# Arquitetura — DRIL Clothing (Fase 2 / consolidada)

- **Status:** APROVADA (Fase 2 — base final para início do Dev)
- **Data:** 2026-12-28
- **Atualizado em:** 2026-12-28 (Criador)
- **Escopo:** MVP (catálogo + checkout + pedido + admin básico) com evolução por adapters.

> Decisões aprovadas não reabertas aqui; detalhes viram ADRs curtos na seção 10. Valores/taxas/prazos de frete e pagamento **não são inventados** — são configuração/contrato.

## 1. Objetivo arquitetural

Construir uma loja própria da DRIL, operável comercialmente, com identidade visual autoral, sem lock-in de scaffold proprietário. Priorizar simplicidade: **monólito modular** Next.js, domínio no servidor, integrações por adapter, banco relacional transacional.

## 2. Stack (aprovada)

| Camada | Escolha | Justificativa |
|---|---|---|
| App | Next.js (App Router) + TypeScript | SSR/SSG/ISR para SEO/performance, uma base para loja+admin |
| UI | Tailwind CSS + componentes próprios (Radix/shadcn pontual para acessibilidade) | Controle visual total (anti-template) |
| Banco | PostgreSQL (gerenciado no deploy) | Transacional, adequado a pedidos/estoque/pagamento |
| ORM | Prisma + migrations versionadas | Tipagem, schema auditável |
| Auth | Auth.js (Credentials) + RBAC | Controle próprio, sem lock-in; admin protegido |
| Storage | S3-compatible (Cloudflare R2 / S3 / Supabase Storage) via adapter | Mídia fora do Git; troca por config |
| Pagamento | Mercado Pago via adapter (sandbox primeiro) | Aprovado; provider isolado |
| Frete | Adapter Melhor Envio (cotação Correios/Sedex por CEP/peso) + motoboy por zona/CEP | Melhor Envio no MVP; motoboy Z1 R$15 / Z2 R$20 / Z3 R$28 (sede Centro Cívico); cliente pode escolher Correios mesmo em Curitiba; cobertura RM a detalhar |
| E-mail | Adapter (Resend/SMTP/SES) | Transacionais; envio real só com credencial |
| Testes | Vitest (unit/domain/integration) + Playwright (e2e smoke) + ESLint + typecheck | Confiança mínima antes de QA |
| Deploy MVP | Vercel + Postgres gerenciado + storage S3-compatible | Aprovado |

## 3. Princípios

- **Monólito modular** (não microserviços).
- **Domínio no servidor:** preço, desconto, estoque, total e transição de status calculados/validados no backend.
- **Integrações por interface:** provider externo nunca vaza para o domínio.
- **Sem segredos no Git:** `.env` local ignorado; `.env.example` só com nomes.
- **Migrations versionadas** no repositório.
- **Imagens como metadados:** URL/chave no banco; arquivo no storage; placeholder local só para dev/seed.
- **Idempotência:** webhooks e operações sensíveis (criação/confirmação de pagamento) usam chave de idempotência.
- **Snapshot no pedido:** item do pedido guarda nome/SKU/preço no momento da compra.

## 4. Módulos (limites)

```text
src/
  app/                      # rotas (store + admin) / composição
  modules/
    catalog/                # produto, categoria, variação, imagem, vitrine
    cart/                   # carrinho, itens, cálculo subtotal
    checkout/               # orquestração checkout (endereço, frete, pagamento)
    orders/                 # pedido, status, snapshot, histórico
    customers/              # dados de contato/endereço (guest no MVP)
    auth/                   # login, sessão, RBAC, recuperação (pós-MVP completo)
    admin/                  # casos de uso administrativos
    integrations/
      payments/             # PaymentProvider + mercadopago adapter
      shipping/             # ShippingProvider + correios/sedex/motoboy adapters/regras
      email/                # EmailProvider
      storage/              # StorageProvider
  components/               # ui/ store/ admin/
  lib/                      # utilitários puros (dinheiro, slug, datas, validação)
  server/                   # db client, env, guards, logger, rate-limit
prisma/                     # schema + migrations + seed
tests/                      # unit/ integration/ e2e/
```

Regras de dependência:
- `app/` chama casos de uso de `modules/`.
- `modules/*` não importam detalhes de provider externo; usam interfaces de `integrations/*`.
- `integrations/*` implementa interfaces e fala com SDK/API externa.
- `lib/` não conhece banco nem provider.

## 5. Modelo de domínio (MVP — tabelas/campos principais)

> Tipos indicativos. Preço/dinheiro em centavos (`Int`). Datas `DateTime`. IDs `cuid/uuid` (definição final no schema).

### 5.1 Identidade e acesso

| Tabela | Campos principais | Observações |
|---|---|---|
| `users` | `id`, `name`, `email` (único), `password_hash`, `role` (`ADMIN`/`CUSTOMER`), `is_active`, `created_at`, `updated_at` | Admin MVP; CUSTOMER preparado para pós-MVP |
| `password_reset_tokens` | `id`, `user_id`, `token_hash`, `expires_at`, `used_at` | pós-MVP funcional; modelagem já prevista |
| `sessions` (ou sessão gerenciada pelo Auth.js) | conforme provider de sessão escolhido | definir na implementação (JWT stateless ou DB sessions) |

### 5.2 Cliente/endereço (guest-friendly)

| Tabela | Campos principais | Observações |
|---|---|---|
| `customers` | `id`, `user_id?` (nullable), `full_name`, `email`, `phone`, `document` (nullable), `created_at` | MVP permite guest (sem `user_id`) |
| `addresses` | `id`, `customer_id`, `label?`, `cep`, `street`, `number`, `complement?`, `district`, `city`, `state`, `country` (`BR`), `is_default` | usado no checkout/pedido |

### 5.3 Catálogo

| Tabela | Campos principais | Observações |
|---|---|---|
| `categories` | `id`, `name`, `slug` (único), `description?`, `active`, `position` | MVP simples |
| `products` | `id`, `name`, `slug` (único), `description`, `category_id?`, `status` (`DRAFT`/`ACTIVE`/`ARCHIVED`), `seo_title?`, `seo_description?`, `created_at`, `updated_at` | produto pai |
| `product_images` | `id`, `product_id`, `storage_key`, `url`, `alt`, `position`, `is_placeholder` | placeholder neutro permitido |
| `product_variants` | `id`, `product_id`, `sku` (único), `size`, `color?`, `price_cents`, `compare_at_cents?`, `cost_cents?` (interno), `stock_qty`, `weight_grams?`, `width_cm?`, `height_cm?`, `length_cm?`, `active` | variação = unidade vendável |
| `inventory_movements` | `id`, `variant_id`, `delta`, `reason` (`SEED`/`MANUAL_ADJUST`/`ORDER_RESERVED`/`ORDER_PAID`/`ORDER_CANCELED`/`RETURN`), `order_id?`, `note?`, `created_by?`, `created_at` | trilha de estoque |

### 5.4 Carrinho

| Tabela | Campos principais | Observações |
|---|---|---|
| `carts` | `id`, `customer_id?`, `session_token` (único), `status` (`OPEN`/`CONVERTED`/`ABANDONED`), `expires_at`, `created_at`, `updated_at` | persistente por token/cookie |
| `cart_items` | `id`, `cart_id`, `variant_id`, `quantity`, `unit_price_cents_snapshot`, `created_at`, `updated_at` | preço revalidado no checkout |

### 5.5 Pedido/pagamento/frete

| Tabela | Campos principais | Observações |
|---|---|---|
| `orders` | `id`, `number` (único legível), `customer_id?`, `email`, `phone`, `status` (`DRAFT`/`PENDING_PAYMENT`/`PAID`/`PROCESSING`/`SHIPPED`/`DELIVERED`/`CANCELED`/`REFUNDED`), `payment_status` (`PENDING`/`AUTHORIZED`/`PAID`/`FAILED`/`REFUNDED`/`CHARGEBACK`), `shipping_status` (`PENDING`/`READY`/`SHIPPED`/`DELIVERED`/`RETURNED`), `currency` (`BRL`), `subtotal_cents`, `discount_cents`, `shipping_cents`, `total_cents`, `shipping_method`, `shipping_zone?`, `shipping_eta_days?` (nullable), `payment_provider`, `payment_method?`, `payment_reference?`, `address_snapshot_json`, `notes_internal?`, `created_at`, `updated_at` | snapshot de endereço evita quebra histórica |
| `order_items` | `id`, `order_id`, `variant_id?`, `product_name`, `variant_sku`, `variant_size`, `variant_color?`, `unit_price_cents`, `quantity`, `line_total_cents`, `image_url?` | snapshot comercial |
| `payment_transactions` | `id`, `order_id`, `provider` (`MERCADOPAGO`), `provider_payment_id?`, `idempotency_key` (único), `method`, `status`, `amount_cents`, `raw_status?`, `error_code?`, `error_message?`, `created_at`, `updated_at` | histórico técnico |
| `webhook_events` | `id`, `provider`, `event_id` (único por provider), `event_type`, `payload_hash`, `payload_json` (mínimo necessário), `received_at`, `processed_at?`, `status` (`RECEIVED`/`PROCESSED`/`IGNORED`/`FAILED`), `error?` | idempotência/auditoria |
| `shipping_quotes` (opcional/log) | `id`, `cart_id?`, `order_id?`, `cep`, `zone`, `method`, `price_cents`, `eta_days?`, `provider`, `created_at` | útil para debug; pode ser simplificado |

### 5.6 Pós-MVP (já previstos, não obrigatórios no MVP)

- `coupons` (`code`, `type`, `value`, `min_total_cents`, `expires_at`, `usage_limit`, `used_count`).
- contas cliente completas (endereços múltiplos salvos, histórico autenticado).
- coleções editoriais avançadas (`collections`, `collection_products`).

## 6. Contratos de adapter (internos)

> Contratos abaixo são especificação de implementação (nomes/campos podem variar levemente no código, mas comportamento deve ser preservado).

### 6.1 Pagamento — `PaymentProvider` (Mercado Pago primeiro)

```ts
interface PaymentProvider {
  createCheckout(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  getPayment(input: { providerPaymentId: string }): Promise<PaymentStatusResult>;
  parseWebhook(input: { headers: Headers; rawBody: string }): Promise<ParsedWebhookEvent>;
  verifyWebhook(input: { headers: Headers; rawBody: string }): Promise<boolean>;
}

type CreatePaymentInput = {
  orderId: string;
  orderNumber: string;
  amountCents: number;
  currency: "BRL";
  description: string;
  payer: { name: string; email: string; phone?: string; document?: string };
  items: Array<{ name: string; quantity: number; unitPriceCents: number; sku?: string }>;
  redirectUrls: { success: string; failure: string; pending: string };
  notificationUrl: string;
  idempotencyKey: string;
  metadata?: Record<string, string>;
};

type CreatePaymentResult = {
  provider: "MERCADOPAGO";
  providerPaymentId?: string;
  checkoutUrl?: string;          // redirect/checkout
  qrCode?: string;               // Pix (quando aplicável)
  qrCodeBase64?: string;
  expiresAt?: string;
  status: "PENDING" | "FAILED";
  raw?: unknown;                 // apenas log seguro/diagnóstico controlado
};

type PaymentStatusResult = {
  providerPaymentId: string;
  status: "PENDING" | "AUTHORIZED" | "PAID" | "FAILED" | "REFUNDED" | "CHARGEBACK";
  paidAt?: string;
  rawStatus?: string;
};
```

Regras Mercado Pago (MVP):
- Usar **sandbox primeiro**; produção só com credenciais/aprovação.
- `idempotencyKey` obrigatória na criação.
- Webhook deve ser verificado (assinatura/segredo conforme mecanismo disponível no provider) e processado de forma idempotente por `provider + event_id`.
- O domínio atualiza pedido por máquina de estado permitida (não confiar em ordem de chegada de evento).
- Não logar payload completo com dados sensíveis; armazenar mínimo necessário para auditoria/debug.

### 6.2 Frete — `ShippingProvider`

```ts
interface ShippingProvider {
  quote(input: ShippingQuoteInput): Promise<ShippingQuote[]>;
}

type ShippingQuoteInput = {
  destinationCep: string;
  items: Array<{ variantId: string; quantity: number; weightGrams?: number; widthCm?: number; heightCm?: number; lengthCm?: number }>;
  subtotalCents: number;
};

type ShippingQuote = {
  provider: "CORREIOS" | "SEDEX" | "MOTOBOY" | "MANUAL_RULE";
  method: string;                // ex: "sedex", "motoboy-curitiba"
  zone: string;                  // ex: "curitiba", "rmc", "br-sedex"
  priceCents: number;
  etaDays?: number;              // apenas se configurado/confirmado
  isAvailable: boolean;
  reasonUnavailable?: string;
};
```

Regras de frete (MVP):
- **Sem inventar preço/prazo.** Valores vêm de configuração (`shipping_zones`/tabela JSON/DB) cadastrada pelo operador.
- Resolução por CEP/faixa/zona: normalizar CEP (8 dígitos) → encontrar zona compatível → retornar métodos disponíveis.
- Métodos suportados no MVP: `SEDEX` (Correios direto/tabela), `MOTOBOY` Curitiba e região.
- Se não houver regra correspondente: retornar indisponível com motivo claro (`"CEP fora da área atendida"` / `"Frete não configurado"`), sem quebrar checkout.
- Adapter Correios API pode ser implementado depois; contrato permanece o mesmo.

### 6.3 E-mail — `EmailProvider`

```ts
interface EmailProvider {
  send(input: { to: string; subject: string; html: string; text?: string; tags?: Record<string,string> }): Promise<{ providerMessageId?: string }>;
}
```

MVP: adapter `noop`/log em dev + interface pronta. Envio real só com credencial.

### 6.4 Storage — `StorageProvider`

```ts
interface StorageProvider {
  upload(input: { key: string; contentType: string; body: Buffer | Uint8Array; isPublic?: boolean }): Promise<{ key: string; url: string }>;
  delete(input: { key: string }): Promise<void>;
  getPublicUrl(input: { key: string }): string;
}
```

MVP: imagens de produto podem usar placeholder local; upload real para S3-compatible quando configurado.

## 7. Auth / RBAC

### Papéis

- `ADMIN`: gerencia catálogo, estoque, pedidos e configurações operacionais.
- `CUSTOMER`: previsto para pós-MVP (conta completa). MVP não exige login do comprador.

### Regras

- Admin protegido por sessão autenticada + checagem de role server-side em toda action/route.
- Senhas com hash forte (`argon2` ou `bcrypt`).
- Rate limit em login e endpoints sensíveis.
- CSRF/sessão segura conforme mecanismo Auth.js.
- Princípio do menor privilégio: operador comum (futuro) só recebe permissões necessárias.

### Matriz MVP (mínima)

| Recurso | Público | Admin |
|---|---:|---:|
| Catálogo público | ler | ler |
| Carrinho/checkout | criar/atualizar próprio | - |
| Pedido próprio (confirmação por token/number+contato) | ler limitado | - |
| Produtos/variantes/imagens/estoque | - | CRUD |
| Pedidos | - | ler/atualizar status |
| Categorias | - | CRUD básico |
| Config frete (regras) | - | CRUD básico (ou seed/config versionada no MVP inicial) |

## 8. Fluxos principais

### 8.1 Checkout

1. Cliente monta carrinho (persistido por `session_token` cookie).
2. Inicia checkout: informa contato + endereço + CEP.
3. Backend valida carrinho (itens ativos, estoque, preço atual), recalcula subtotal.
4. Backend cotação frete (`ShippingProvider.quote`) por CEP/zona.
5. Cliente escolhe frete e método de pagamento.
6. Backend cria/atualiza `customer` guest, cria `order` + `order_items` snapshot, reserva/valida estoque conforme estratégia definida.
7. Backend cria pagamento no Mercado Pago (`createCheckout`) com `idempotencyKey`.
8. Retorna URL/QR para pagamento; pedido fica `PENDING_PAYMENT`.
9. Cliente retorna para página de confirmação/pendência.

### 8.2 Pedido (máquina de estado)

Estados pedido (`orders.status`):
- `DRAFT` → criado internamente antes da confirmação do pagamento (opcional)
- `PENDING_PAYMENT` → aguardando pagamento
- `PAID` → pagamento confirmado
- `PROCESSING` → separação/preparo
- `SHIPPED` → enviado
- `DELIVERED` → entregue
- `CANCELED` → cancelado
- `REFUNDED` → estornado

Regras:
- Transições inválidas são rejeitadas (ex.: `DELIVERED` não volta para `PENDING_PAYMENT`).
- Admin pode mover estados operacionais permitidos (`PAID`→`PROCESSING`→`SHIPPED`→`DELIVERED`) e cancelar conforme regra.
- Mudança de status registra trilha (audit log simples em tabela ou evento de domínio).

### 8.3 Webhook pagamento (Mercado Pago)

1. Endpoint recebe webhook.
2. Verifica assinatura/autenticidade (`verifyWebhook`).
3. Extrai `event_id`/referência e calcula `payload_hash`.
4. Se `provider+event_id` já processado: responde 200 idempotente (sem efeito colateral).
5. Persiste `webhook_events` (`RECEIVED`).
6. Consulta fonte de verdade do pagamento (`getPayment`) quando necessário.
7. Atualiza `payment_transactions` e `orders.payment_status/status` em transação DB.
8. Marca evento `PROCESSED` (ou `FAILED` com erro).
9. Dispara e-mail transacional (quando configurado) por evento de negócio, também idempotente.

## 9. Variáveis de ambiente (.env.example)

> Apenas nomes, sem valores reais. `.env` local é ignorado pelo Git.

```env
# App
NODE_ENV=
APP_URL=
APP_ENV=                 # development | staging | production

# Banco
DATABASE_URL=

# Auth
AUTH_SECRET=
AUTH_URL=
ADMIN_SEED_EMAIL=        # opcional, só dev/seed
ADMIN_SEED_PASSWORD=     # opcional, só dev/seed

# Storage (S3-compatible)
STORAGE_PROVIDER=        # s3 | local
S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=
S3_PUBLIC_BASE_URL=

# Mercado Pago
PAYMENT_PROVIDER=        # mercadopago | mock
MERCADOPAGO_ACCESS_TOKEN=
MERCADOPAGO_PUBLIC_KEY=
MERCADOPAGO_WEBHOOK_SECRET=
MERCADOPAGO_MODE=        # sandbox | production

# Frete
SHIPPING_PROVIDER=       # rules | correios | mock
SHIPPING_ORIGIN_CEP=
SHIPPING_RULES_SOURCE=    # db | json
CORREIOS_API_TOKEN=
CORREIOS_API_BASE_URL=

# E-mail
EMAIL_PROVIDER=          # noop | resend | smtp
EMAIL_FROM=
RESEND_API_KEY=
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=

# Observabilidade (opcional)
LOG_LEVEL=
SENTRY_DSN=
```

## 10. Estratégia de testes

| Camada | Ferramenta | O que cobre | Quando roda |
|---|---|---|---|
| Unit (domínio) | Vitest | preço centavos, carrinho, cálculo frete por regra, transição de status, validações | a cada feature/CI |
| Integração (DB/adapters) | Vitest + DB de teste | Prisma/migrations, pedido+itens snapshot, idempotência webhook, estoque | a cada feature/CI |
| E2E smoke | Playwright | catálogo→PDP→carrinho→checkout→confirmação; login admin→CRUD produto→ver pedido | antes de QA/release |
| Contrato de adapter | Vitest (mocks/fixtures) | mapeamento de status Mercado Pago, parser webhook, cotação frete por zona | a cada mudança em integração |
| Estático | ESLint + TypeScript | tipos, imports, padrões | local/CI |
| Segurança/higiene | checklist QA | segredos, RBAC, validação server-side, logs sem PII sensível | QA |

Regras:
- Não depender de credenciais reais para testes automatizados; usar sandbox mockado/fixtures.
- Casos de borda mínimos: CEP inválido, CEP fora da área, item sem estoque, pagamento duplicado/webhook repetido, total divergente.
- QA executa plano próprio em `docs/qa/PLANO-DE-TESTES.md` (não alterar laudos existentes).

## 11. ADRs curtos (decisões aprovadas)

### ADR-001 — Monólito modular Next.js
- **Decisão:** Next.js + TypeScript monólito modular.
- **Status:** Aprovada (2026-12-28).
- **Motivo:** menor complexidade operacional para MVP, uma base para loja/admin, bom SEO.
- **Consequência:** manter limites de módulo para evitar acoplamento.

### ADR-002 — PostgreSQL + Prisma
- **Decisão:** PostgreSQL gerenciado + Prisma migrations.
- **Status:** Aprovada (2026-12-28).
- **Motivo:** transações, consistência de pedido/estoque, tipagem.
- **Consequência:** exige disciplina de migration/seed.

### ADR-003 — Deploy MVP Vercel + Postgres + S3-compatible
- **Decisão:** Vercel + Postgres gerenciado + storage S3-compatible.
- **Status:** Aprovada (2026-12-28).
- **Motivo:** publicação simples, storage desacoplado.
- **Consequência:** storage local só dev; produção depende de configuração.

### ADR-004 — Pagamento Mercado Pago por adapter
- **Decisão:** Mercado Pago (sandbox primeiro), encapsulado em `PaymentProvider`.
- **Status:** Aprovada (2026-12-28).
- **Motivo:** provider escolhido pelo dono; isolamento reduz lock-in.
- **Consequência:** webhook idempotente e mapeamento de status são obrigatórios.

### ADR-005 — Frete Correios/Sedex + motoboy por regras
- **Decisão:** Correios direto + Sedex + motoboy Curitiba/região via `ShippingProvider` e regras por CEP/faixa/zona.
- **Status:** Aprovada (2026-12-28).
- **Motivo:** atende operação local + envio nacional inicial.
- **Consequência:** regras/preços/prazos precisam cadastro do dono; sem valores inventados.

### ADR-006 — MVP escopo enxuto
- **Decisão:** MVP = catálogo + checkout + pedido + admin básico. Pós-MVP = conta cliente completa, cupom avançado, coleções extras.
- **Status:** Aprovada (2026-12-28).
- **Motivo:** reduzir risco e tempo até operação.
- **Consequência:** modelagem prevê evolução, mas UI/fluxos avançados ficam fora.

### ADR-007 — Direção visual e artes
- **Decisão:** brutalista/editorial de rua, P&B + cinza + oliva, placeholders neutros; inspiração obeyclothing.com.br (referência, não cópia). Artes finais do dono.
- **Status:** Aprovada (2026-12-28).
- **Motivo:** identidade DRIL acima de template.
- **Consequência:** componentes devem suportar troca de asset sem refatoração.

## 12. Pendências técnicas (para o Dev/Dril)

- Confirmar mecanismo de sessão Auth.js (JWT vs DB session) na implementação.
- Confirmar estratégia de reserva de estoque (reservar no checkout vs confirmar no pagamento). **Recomendação:** validar estoque na criação e decrementar no evento de pagamento confirmado, com proteção contra oversell.
- Confirmar formato de regra de frete (JSON versionado ou tabela admin).
- Confirmar se "Correios direto" exigirá integração API ou tabela manual no MVP (P2 do briefing).
- Criar `.env.example` completo na Fase 3/Setup (ver seção 9).