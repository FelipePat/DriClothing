# Plano: DRIL Clothing — E-commerce

- **Status:** ativo
- **Prioridade:** alta
- **Template:** `marketplace` (base docs) + planejamento de produto digital
- **Slug:** `driclothing`
- **Criado em:** 2026-12-28
- **Atualizado em:** 2026-12-30 (correções P1/P2 do laudo QA 2026-12-29 aplicadas; aguardando re-homologação QA)
- **Repo alvo:** https://github.com/FelipePat/DriClothing.git (remote configurado; push só com confirmação explícita)

## Objetivo
Construir a loja virtual própria da DRIL com identidade visual autoral (streetwear/arte urbana), experiência de compra profissional e base técnica pronta para operação comercial. Desenvolvimento antecipado; publicação quando houver investimento/serviços configurados.

## Critérios de aceite do MVP (testáveis — base para QA)

> Preço/total em centavos no domínio; pagamentos/fretes em sandbox/configuração no MVP. "Funciona" = evidência reproduzível (teste/fluxo registrado).

### CA-MVP-01 — Catálogo público
- [ ] CA-MVP-01a: Home lista produtos ativos com nome, preço e imagem (ou placeholder `ARTE DO DONO — PLACEHOLDER`).
- [ ] CA-MVP-01b: Página de catálogo/listagem exibe apenas produtos `ACTIVE` e permite abrir a PDP por slug.
- [ ] CA-MVP-01c: PDP exibe nome, descrição, preço, variações de tamanho, disponibilidade por variante e galeria/placeholder.
- [ ] CA-MVP-01d: Variante sem estoque não permite adicionar quantidade acima de zero no checkout (UI bloqueia e backend valida).

### CA-MVP-02 — Carrinho
- [ ] CA-MVP-02a: Usuário adiciona variante ao carrinho e vê item, quantidade, preço unitário e subtotal.
- [ ] CA-MVP-02b: Carrinho persiste entre recarregamentos no mesmo navegador (cookie/session token).
- [ ] CA-MVP-02c: Alterar quantidade/remove item recalcula subtotal corretamente (centavos).
- [ ] CA-MVP-02d: Carrinho com item inativo/sem estoque suficiente é revalidado no checkout com mensagem clara.

### CA-MVP-03 — Checkout e frete
- [ ] CA-MVP-03a: Checkout coleta dados mínimos (nome, e-mail, telefone, endereço, CEP) com validação server-side.
- [ ] CA-MVP-03b: Informar CEP válido retorna ao menos uma opção de frete quando houver regra configurada para a zona.
- [ ] CA-MVP-03c: CEP fora de área/regra retorna estado "frete indisponível" com motivo, sem quebrar a página.
- [ ] CA-MVP-03d: Seleção de frete atualiza total (`subtotal + frete - desconto`) antes de confirmar pagamento.
- [ ] CA-MVP-03e: Regras suportam métodos `SEDEX` e `MOTOBOY` (Curitiba/região) por CEP/faixa/zona configurável.

### CA-MVP-04 — Pagamento Mercado Pago (sandbox)
- [ ] CA-MVP-04a: Criar checkout gera pedido `PENDING_PAYMENT` e referência de pagamento Mercado Pago sandbox (ou mock em teste automatizado).
- [ ] CA-MVP-04b: Retorno/consulta de pagamento aprovado atualiza pedido para `PAID`/`payment_status=PAID`.
- [ ] CA-MVP-04c: Webhook de pagamento é idempotente: mesmo `event_id` processado duas vezes não duplica efeito (status/movimento).
- [ ] CA-MVP-04d: Falha/pendência de pagamento mantém pedido sem marcar como pago e exibe estado correto ao usuário.

### CA-MVP-05 — Pedido
- [ ] CA-MVP-05a: Pedido é criado com número legível único, itens snapshot (nome/SKU/tamanho/preço unitário/quantidade), endereço snapshot e totais.
- [ ] CA-MVP-05b: Página de confirmação exibe número do pedido, resumo de itens, total e status de pagamento.
- [ ] CA-MVP-05c: Transições de status inválidas são rejeitadas pelo domínio (teste automatizado).

### CA-MVP-06 — Admin básico
- [ ] CA-MVP-06a: `/admin` (ou rota equivalente) exige autenticação; usuário não autenticado é redirecionado/bloqueado.
- [ ] CA-MVP-06b: Usuário com role `ADMIN` consegue criar/editar produto, variante (preço/estoque/SKU/tamanho) e imagem/placeholder.
- [ ] CA-MVP-06c: Admin lista pedidos e abre detalhe com itens, cliente/contato, endereço, pagamento e status.
- [ ] CA-MVP-06d: Admin consegue atualizar status operacional de pedido (`PAID`→`PROCESSING`→`SHIPPED`→`DELIVERED`) respeitando regras.
- [ ] CA-MVP-06e: Usuário sem role admin não acessa rotas/ações de admin (resposta 401/403).

### CA-MVP-07 — Base técnica e segurança mínima
- [ ] CA-MVP-07a: Migrations Prisma versionadas sobem em banco limpo; seed cria admin de dev (via env) e catálogo placeholder.
- [ ] CA-MVP-07b: `.env.example` lista todas as variáveis necessárias sem valores reais; `.env` não está versionado.
- [ ] CA-MVP-07c: `lint`, `typecheck` e testes automatizados passam no comando documentado.
- [ ] CA-MVP-07d: Validação server-side (Zod ou equivalente) rejeita payload inválido em checkout/auth/admin.
- [ ] CA-MVP-07e: Logs/webhooks não expõem segredos nem dados sensíveis desnecessários.

### CA-MVP-08 — Identidade visual aplicada (MVP)
- [ ] CA-MVP-08a: UI usa tokens/base do design system DRIL (P&B/cinza/oliva, tipografia, grid) sem layout genérico de template.
- [ ] CA-MVP-08b: Placeholders usam rótulo `ARTE DO DONO — PLACEHOLDER` e são substituíveis por asset/URL sem refatoração.
- [ ] CA-MVP-08c: Fluxo de compra é legível em mobile (320px+) e desktop.

## Critérios de aceite futuros (pós-MVP)
- [ ] CA-F01: Conta cliente completa (cadastro/login/recuperação/histórico/endereço salvo).
- [ ] CA-F02: Cupom avançado (tipos, limites, expiração, combinação de regras).
- [ ] CA-F03: Coleções editoriais avançadas e landing de drop.
- [ ] CA-F04: Integrações produção (pagamento/frete/e-mail/storage) com credenciais reais e checklist.
- [ ] CA-F05: SEO/performance/acessibilidade aprofundados e observabilidade.

## Escopo
- **Entra (MVP):** catálogo público, PDP, carrinho, checkout, frete por regra (Sedex/motoboy), pagamento Mercado Pago sandbox, pedido, admin básico, base técnica, docs.
- **Não entra (agora):** conta cliente completa, cupom avançado, coleções extras, fiscal automático, multi-seller, produção sem aprovação.
- **Premissas:** BR/PT-BR/BRL; catálogo pequeno/médio; 1 marca; regras de frete cadastradas pelo dono; credenciais reais depois.

## Backlog por épico (detalhado)

### Épico E0 — Decisões e base de planejamento (Fase 2)
**Dependências:** nenhuma. **Responsável:** Criador/Dril/Designer.
- [x] E0.1 Diagnóstico das referências e arquitetura base aprovada.
- [x] E0.2 Preencher `docs/BRIEFING.md` completo.
- [x] E0.3 Consolidar `docs/ARQUITETURA.md` final de Fase 2.
- [x] E0.4 Detalhar backlog/CA no `PLANO.md`.
- [ ] E0.5 DRIL Designer: consolidar `docs/design/DESIGN-SYSTEM.md` e `WIREFRAMES.md` (tokens, componentes, telas MVP).
- [ ] E0.6 Dono validar premissas bloqueantes P1-P5 (frete, MP, dados legais, catálogo inicial).

### Épico E1 — Fundação técnica (Fase 3)
**Dependências:** E0.3, E0.5 (tokens mínimos). **Responsável:** Dev.
- [x] E1.1 Bootstrap Next.js + TypeScript + Tailwind + ESLint + Vitest (estrutura do repo). Evidência: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` ok (2026-12-28).
- [x] E1.2 Configurar Prisma + PostgreSQL + scripts de migration/seed (`db:migrate`, `db:seed`, `db:generate`). Evidência: `prisma/schema.prisma`, `prisma/migrations/20260328000000_init/migration.sql`, `prisma/seed.ts`.
- [x] E1.3 Implementar schema MVP (users, customers, addresses, categories, collections, products, variants, images, carts, orders, payments, webhooks, inventory/coupons). Evidência: `prisma/schema.prisma`.
- [x] E1.4 Implementar `.env.example` completo + loader/validação de env no server. Evidência: `.env.example`, `src/lib/env.ts`.
- [x] E1.5 Implementar NextAuth credenciais + RBAC (`ADMIN`) + proteção de rotas admin. Evidência: `src/server/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`, `src/middleware.ts`, `src/app/admin/(dashboard)/layout.tsx`.
- [x] E1.6 Criar layout base (store/admin), tokens visuais DRIL e componentes UI mínimos. Evidência: `src/app/globals.css`, `tailwind.config.ts`, `src/components/store/*`, `src/components/admin/*`, páginas `/`, `/catalogo`, `/admin/login`, `/admin`.
- [x] E1.7 Seed: admin dev, categorias, produtos/variantes placeholder, regras de frete exemplo. Evidência: `prisma/seed.ts`, `src/config/shipping-rules.ts`.
- [ ] E1.8 Playwright e2e (smoke) — pendente (não instalado no E1 para manter fundação leve; planejar em E6/E2).
**Entrega:** app builda/testa localmente; login admin protegido por middleware+RBAC; banco migra/seed quando `DATABASE_URL` configurado. Limitação: execução real com DB não validada neste ambiente (Postgres não configurado aqui).

### Épico E2 — Catálogo e vitrine (Fase 4a)
**Dependências:** E1. **Responsável:** Dev + Designer.
- [x] E2.1 Modelagem e queries de catálogo (produtos ativos, PDP por slug, variantes, filtros, fallback sem DB). Evidência: `src/modules/catalog/queries.ts`.
- [x] E2.2 Home com vitrine/editorial DRIL + produtos destacados (mantido/aprimorado). Evidência: `src/app/(store)/page.tsx`.
- [x] E2.3 Página catálogo/listagem com filtros básicos (categoria, coleção, tamanho, busca) via querystring GET. Evidência: `src/app/(store)/catalogo/page.tsx`.
- [x] E2.4 PDP com galeria (placeholder), preço, seleção de tamanho, estado sem estoque, guia de medidas (placeholder), frete por CEP e CTA adicionar ao carrinho (stub E3). Evidência: `src/app/(store)/catalogo/[slug]/page.tsx`, `src/components/store/product-purchase-box.tsx`, `src/components/store/shipping-calculator.tsx`.
- [x] E2.5 Placeholders de imagem mantidos (local/public). StorageProvider S3 real permanece pendente (adapter/integração futura). Evidência: imagens por URL/placeholder no admin e `public/placeholders/`.
- [x] E2.6 SEO mínimo: metadata/OG/canonical em catálogo e PDP (generateMetadata). Sitemap/robots ficam pendentes. Evidência: `src/app/(store)/catalogo/page.tsx`, `src/app/(store)/catalogo/[slug]/page.tsx`.
**CAs:** CA-MVP-01, CA-MVP-08.

### E3 - Carrinho e checkout (Fase 4b)
**Dependências:** E2, E1.3. **Responsável:** Dev.
- [x] E3.1 Carrinho server-side/session token (criar/ler/atualizar/remover). Evidência: `src/modules/cart/actions.ts` (cookie `dril_cart_token`, DB `carts/cart_items`, getOrCreateCartId, add/update/remove).
- [x] E3.2 UI carrinho (página) com subtotal e ações. Evidência: `src/app/(store)/carrinho/page.tsx`, `src/components/store/cart-items.tsx` (qtd +/-/remover, subtotal, aviso de item indisponível).
- [x] E3.3 Checkout: formulário contato/endereço com validação. Evidência: `src/app/(store)/checkout/page.tsx`, `src/components/store/checkout-form.tsx`, `src/modules/checkout/schemas.ts` (Zod server-side).
- [x] E3.4 ShippingProvider + regras por CEP/faixa/zona (Sedex/motoboy). Evidência: `src/modules/shipping/quote.ts` (MotoboyLocalProvider Z1/Z2/Z3 por faixa CEP; MelhorEnvioApiProvider quando `MELHOR_ENVIO_TOKEN` existe; fallback stub "A cotar" sem token; sem inventar cotação). Action: `src/modules/shipping/actions.ts`.
- [x] E3.5 Cálculo de totais no servidor (subtotal/frete/total). Evidência: `src/lib/order-utils.ts`, `src/modules/checkout/actions.ts` (recalcula subtotal/frete no servidor, não confia no cliente).
- [x] E3.6 Criação de pedido snapshot + reserva/validação de estoque. Evidência: `src/modules/checkout/actions.ts` (transação: revalida estoque/preço, `updateMany` condicional anti-oversell, cria order+items snapshot, cria `inventory_movements` ORDER_RESERVED, marca cart CONVERTED).
**CAs alvo:** CA-MVP-02, CA-MVP-03, CA-MVP-05 (parcial) — pendente homologação QA.

### E4 - Pagamento Mercado Pago (Fase 6a/MVP)
**Dependências:** E3, credenciais sandbox (ou mock). **Responsável:** Dev.
- [x] E4.1 PaymentProvider interface + adapter Mercado Pago sandbox. Evidência: `src/modules/integrations/payments/mercadopago.ts` (`PaymentProvider`, `MercadoPagoPaymentProvider` com preference/checkout, `MockPaymentProvider` quando sem credenciais).
- [x] E4.2 Criar preferência/checkout de pagamento e persistir transação. Evidência: `createOrderAction` cria pagamento após pedido e persiste `payment_transactions` (idempotencyKey `order:<id>:create`).
- [x] E4.3 Endpoint de webhook com verificação + idempotência (`webhook_events`). Evidência: `src/app/api/webhooks/mercadopago/route.ts` (upsert por provider+eventId, ignora já processado, consulta status no provider, atualiza pedido/transação em transação DB). Regra pura testada em `webhook-idempotency.ts`.
- [x] E4.4 Consulta/atualização de status de pagamento (fonte de verdade). Evidência: `getPaymentStatus()` consulta `/v1/payments/:id` no MP; webhook usa status consultado (não confia só no payload).
- [x] E4.5 Página de retorno/pendência/sucesso/falha. Evidência: `src/app/(store)/pedido/[number]/retorno/page.tsx` + `src/components/store/mock-payment-controls.tsx` (simulação apenas provider MOCK).
- [x] E4.6 Testes com fixtures (aprovado, pendente, falho, webhook duplicado). Evidência: `tests/unit/webhook-idempotency.test.ts` (decisão idempotente + mock provider), `tests/unit/cart.test.ts`, `tests/unit/order-utils.test.ts`, `tests/unit/shipping-quote.test.ts`. Limitação: sem teste de integração real com DB/MP (depende de Postgres/credenciais).
**CAs alvo:** CA-MVP-04, CA-MVP-05 — pendente homologação QA.

### Épico E5 — Admin básico (Fase 5)
**Dependências:** E1.5, E1.3. **Responsável:** Dev.
- [x] E5.1 Lista/criação/edição/exclusão de produtos (admin). Evidência: `src/app/admin/(dashboard)/produtos/*`, `src/modules/admin/actions.ts`.
- [x] E5.2 Gestão de variantes (SKU, tamanho, preço em centavos, estoque, ativo). Evidência: tela de edição do produto + actions create/update/deleteVariantAction.
- [x] E5.3 Gestão de imagens por URL/placeholder (add/remove). Upload S3 real pendente (sem credenciais). Evidência: actions addImageAction/deleteImageAction.
- [x] E5.4 Lista/detalhe de pedidos + atualização de status (pedido/fulfillment) com validação de transição e RBAC. Evidência: `src/app/admin/(dashboard)/pedidos/page.tsx`, `src/app/admin/(dashboard)/pedidos/[number]/page.tsx`, `src/modules/orders/queries.ts`, actions `updateOrderStatusAction`/`updateOrderShippingStatusAction` em `src/modules/admin/actions.ts`, link no `src/components/admin/admin-shell.tsx`.
- [x] E5.5 Gestão simples de categorias e coleções (CRUD básico). Evidência: `/admin/categorias`, `/admin/colecoes`.
- [x] E5.6 Auditoria mínima de estoque: ajuste manual gera `inventory_movements` (transação com atualização de estoque). Evidência: `adjustStockAction` + exibição dos últimos movimentos na tela do produto.
**CAs:** CA-MVP-06, CA-MVP-07.

### Épico E6 — Qualidade, segurança e lançamento (Fase 7)
**Dependências:** E2-E5. **Responsável:** QA + Dev.
- [x] E6.1 Plano de testes por CA (`docs/qa/PLANO-DE-TESTES.md`) criado/atualizado (baseado nos CAs MVP).
- [x] E6.2 Testes unitários domínio (cart, pricing, shipping rules, order status, rate limit). Evidência: `tests/unit/status-and-rate-limit.test.ts` + suíte existente (47 testes).
- [ ] E6.3 Testes integração (checkout/pedido/webhook idempotente com DB real) — pendente (requer Postgres/credenciais).
- [ ] E6.4 Smoke e2e (compra sandbox + admin básico) — pendente (Playwright não instalado; validar manualmente com DB).
- [x] E6.5 Checklist segurança/LGPD/segredos (técnico MVP): headers de segurança no Next, rate limit best-effort in-memory (login e webhook MP), validação de content-type/tamanho no webhook, robots.txt + sitemap.xml, páginas institucionais placeholder "a confirmar" sem texto jurídico inventado. Evidência: `next.config.js`, `src/lib/rate-limit.ts`, `src/server/auth.ts`, `src/app/api/webhooks/mercadopago/route.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/(store)/{trocas,privacidade,termos,contato}/page.tsx`.
- [x] E6.6 Checklist de lançamento atualizado. Evidência: `operacao/CHECKLIST-LANCAMENTO.md`.
**CAs:** CA-MVP-07, todos os CAs MVP (homologação QA pendente).

## Dependências e sequência

```text
E0 (planejamento) -> E1 (fundação)
E1 -> E2 (catálogo) -> E3 (carrinho/checkout) -> E4 (pagamento)
E1 -> E5 (admin) (pode paralelizar com E2/E3)
E2-E5 -> E6 (QA/lancamento)
```

Caminho crítico MVP: **E0 → E1 → E2 → E3 → E4 → E6**.

## Decisões
- 2026-12-28: Não desenvolver loja na Entrega 1; entregar diagnóstico/plano. (dono)
- 2026-12-28: Não alterar os 3 repos de referência. (regra)
- 2026-12-28: Artes finais são do dono; usar placeholders neutros. (dono)
- 2026-12-28: Criado agente `dril-designer` no workspace. (Dril)
- 2026-12-28: Stack APROVADA: Next.js + TypeScript + PostgreSQL + Prisma + adapters (monólito modular). (dono)
- 2026-12-28: Deploy MVP APROVADO: Vercel + Postgres gerenciado + storage S3-compatible. (dono)
- 2026-12-28: Pagamento inicial APROVADO: Mercado Pago (adapter, sandbox primeiro). (dono)
- 2026-12-28: Frete inicial APROVADO: Melhor Envio (Correios/Sedex e opções disponíveis) + motoboy Curitiba e região (regras por CEP/faixa/zona). Cliente pode escolher Correios mesmo em Curitiba. (dono)
- 2026-12-28: Motoboy (valores provisórios confirmados pelo dono para MVP): Z1 Centro/Centro Cívico R$15, Z2 Curitiba urbana R$20, Z3 Região Metropolitana R$28. Sede: Centro Cívico. Cobertura por CEP/bairro da RM ainda a detalhar. (dono)
- 2026-12-28: Escopo MVP APROVADO: catálogo + checkout + pedido + admin básico. Pós-MVP: conta cliente completa, cupom avançado, coleções extras. (dono)
- 2026-12-28: Direção visual APROVADA: brutalista/editorial de rua, anti-template, P&B + cinza + oliva, placeholders neutros; inspiração: obeyclothing.com.br (referência de atitude/editorial, não cópia). (dono)
- 2026-12-28: Slug/pasta local definido como `driclothing` (igual ao repo). (dono)
- 2026-12-28: Repo GitHub `FelipePat/DriClothing`: iniciar estrutura/documentação após aprovação explícita de push. (dono)
- 2026-12-28: Fase 2 consolidada (Criador): briefing, arquitetura e backlog/CA detalhados em docs/PLANO; sem mudança de escopo, apenas detalhamento das decisões aprovadas. (Criador)
- 2026-12-28: E1 fundação implementada (Dev). Stack efetiva: Next.js 14.2.5 (App Router) + TS + Tailwind 3 + ESLint + Vitest + Prisma 5 + NextAuth v4 (credentials/JWT) + bcryptjs + Zod. Decisão pragmática: NextAuth v4 em vez de Auth.js v5 beta pela estabilidade no App Router; RBAC por role no JWT + middleware + checagem server-side no layout admin. (Dev)
- 2026-12-28: Schema Prisma inclui coleções e cupons (previstos na arquitetura/pós-MVP) além das tabelas núcleo do E1; sem lógica de negócio ainda. (Dev)
- 2026-12-28: Migration inicial criada como prisma/migrations/20260328000000_init/migration.sql via prisma migrate diff (sem DB rodando no ambiente). Requer DATABASE_URL válido para aplicar. (Dev)
- 2026-12-28: Páginas de loja com fallback placeholder quando DB indisponível; admin mostra aviso de DB não conectado. Isso permite build/lint/typecheck/test sem Postgres local. (Dev)
- 2026-12-28: .gitignore reforçado para .next/, out/, .vercel/, prisma/dev.db. Sem .env commitado. (Dev)
- 2026-12-28: E2+E5 (MVP) implementados (Dev). Catálogo real com filtros (categoria/coleção/tamanho/busca), PDP com galeria/variantes/estoque/guia de medidas/frete por CEP (motoboy Z1/Z2/Z3 por faixas CEP provisórias configuráveis + Correios/Melhor Envio stub "a cotar" sem token) e CTA de carrinho stub (E3). Admin CRUD: produtos, variantes, imagens URL/placeholder, categorias, coleções e ajuste de estoque com inventory_movement transacional. RBAC server-side nas actions. Testes: +14 (shipping quote + admin schemas). Sem push, sem .env, sem artes finais. (Dev)
- 2026-12-28: E5.4 implementado (Dev): admin de pedidos (lista/detalhe com itens, endereço snapshot, pagamentos e movimentos de estoque) + atualização de status de pedido/fulfillment com validação de transição no servidor e RBAC (requireAdmin + middleware). (Dev)
- 2026-12-28: E6 hardening técnico (Dev): headers de segurança no Next config, rate limit best-effort in-memory (login e webhook MP), validação de content-type/tamanho no webhook, robots.txt + sitemap.xml, páginas institucionais placeholder (trocas/privacidade/termos/contato) marcadas "a confirmar" sem texto jurídico inventado, checklist de lançamento atualizado, plano de testes QA criado (`docs/qa/PLANO-DE-TESTES.md`). (Dev)
- 2026-12-28: Aviso npm: next@14.2.5 tem advisory de segurança (mensagem do npm audit/install). Recomenda-se atualizar para versão patch 14.2.x segura antes de exposição pública. (Dev)

## Correções QA (2026-12-30 — pós laudo 2026-12-29)

### P1 corrigidos
- [x] **A-01 Webhook MP sem assinatura/autenticidade:** adicionada validação de assinatura (`x-signature` + `x-request-id`) com HMAC SHA-256 (`MERCADOPAGO_WEBHOOK_SECRET`) em `src/modules/integrations/payments/mercadopago-webhook.ts`. Rota `/api/webhooks/mercadopago` rejeita requests inválidos (`401`) e bloqueia modo real `MERCADOPAGO` sem segredo configurado (`503`). Modo `MOCK` sem segredo permanece permitido apenas fora de produção (explícito); em produção exige segredo por padrão seguro. Idempotência preservada.
- [x] **A-02 Checkout sem compensação:** fluxo extraído para `src/modules/checkout/create-order.ts` com compensação transacional. Se `createPayment()` falhar após commit do pedido, o sistema cancela pedido, marca pagamento como FAILED, devolve estoque, registra movimento `ORDER_CANCELED` e reabre carrinho (`OPEN`). Carrinho só é convertido após pagamento criado/persistido com sucesso. Falha conhecida do provider (`status FAILED`) também compensa. Persistência pós-provider com tratamento de erro + compensação.

### P2 tratados (viáveis)
- [x] **A-03 Idempotência testada no fluxo real:** rota usa handler real `src/modules/integrations/payments/mercadopago-webhook-handler.ts` que chama `decideWebhookProcessing` (helper) e aplica claim/lock otimista por unique constraint + status (`RECEIVED`/`FAILED`/`IGNORED`). Testes cobrem handler com eventos novos, duplicados PROCESSED, RECEIVED em voo, FAILED reprocessável e ignorados.
- [x] **A-04 Segredo dev previsível/env:** `getAuthSecret()` não usa mais fallback previsível em runtime dev/prod; exige `NEXTAUTH_SECRET/AUTH_SECRET` (exceto build/test). `.env.example` sem senha exemplo fraca (campos de seed admin vazios) e com `MERCADOPAGO_WEBHOOK_SECRET` documentado.
- [x] **A-05 Edição direta de estoque:** `updateVariantAction` agora roda em transação, calcula delta e registra `inventory_movement` (`MANUAL_ADJUST`) quando estoque muda na edição da variante.
- [x] **A-06 Next.js patch:** atualizado `next` e `eslint-config-next` para `14.2.35` (patch 14.2.x mais recente disponível no registro no momento da correção) + lockfile atualizado.

### Evidências (execução local)
- `npm install --legacy-peer-deps` (atualização lockfile/next 14.2.35): PASS (lockfile atualizado; next/eslint-config-next 14.2.35).
- `npm run lint`: PASS (`✔ No ESLint warnings or errors`).
- `npm run typecheck`: PASS (`tsc --noEmit` sem erros).
- `npm test`: PASS (`10 passed (10)` arquivos, `68 passed (68)` testes).
- `npm run build`: PASS (Next.js 14.2.35 build limpo; rotas `/api/webhooks/mercadopago` e demais geradas).

### Pendências (não resolvidas aqui)
- Validação runtime com Postgres real + migrations/seed + MP sandbox (A-06 do laudo original / ambiente).
- Smoke e2e Playwright.
- Credenciais/segredos reais (dono): `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET`, `NEXTAUTH_SECRET`, `APP_URL/NEXTAUTH_URL`.

## Riscos / bloqueios
- **P1 Frete motoboy (bloqueante para valores reais):** faltam áreas/CEP, preço e prazo de Curitiba/região.
- **P2 Correios direto (bloqueante de implementação):** definir se MVP usa tabela manual ou API/contrato Correios.
- **P3 Mercado Pago:** faltam conta/chaves sandbox e métodos habilitados.
- **P4 Dados legais/operacionais:** CNPJ/CPF, razão/nome exibido, política de troca, contato, endereço.
- **P5 Catálogo inicial:** produtos, tamanhos, medidas, fotos/arte.
- **P6 Domínio/produção:** só na fase de publicação.

## Próximo passo (acionar QA / dono)

1. **Validar local com DB real (dono/dev):** configurar `.env` com `DATABASE_URL` Postgres, rodar `npm run db:generate && npm run db:migrate && npm run db:seed && npm run dev`. Validar fluxo completo: catálogo → PDP → carrinho → checkout → pedido → retorno (MOCK/MP sandbox) → admin pedidos.
2. **QA independente:** executar `docs/qa/PLANO-DE-TESTES.md`, registrar evidências e emitir laudo em `docs/qa/AAAA-MM-DD-laudo.md`. Não marcar CAs como homologados sem laudo.
3. **Credenciais/configuração (dono):** Mercado Pago sandbox (`MERCADOPAGO_ACCESS_TOKEN`), `APP_URL`/`NEXTAUTH_URL`, regras de frete reais e dados legais/contato.
4. **Pendências técnicas:** StorageProvider S3 real (quando houver credenciais), testes de integração com DB real, smoke e2e Playwright.
5. **Segurança antes de publicar:** atualizar Next.js para patch 14.2.x seguro (npm audit) e revisar rate limit/borda para produção.
