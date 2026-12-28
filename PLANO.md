# Plano: DRIL Clothing — E-commerce

- **Status:** ativo
- **Prioridade:** alta
- **Template:** `marketplace` (base docs) + planejamento de produto digital
- **Slug:** `driclothing`
- **Criado em:** 2026-12-28
- **Atualizado em:** 2026-12-28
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
- [ ] E1.1 Bootstrap Next.js + TypeScript + Tailwind + ESLint + Vitest + Playwright (estrutura do repo).
- [ ] E1.2 Configurar Prisma + PostgreSQL + scripts de migration/seed (`db:migrate`, `db:seed`).
- [ ] E1.3 Implementar schema MVP (users, customers, addresses, categories, products, variants, images, carts, orders, payments, webhooks, inventory).
- [ ] E1.4 Implementar `.env.example` completo + loader/validação de env no server.
- [ ] E1.5 Implementar Auth.js credenciais + RBAC (`ADMIN`) + proteção de rotas admin.
- [ ] E1.6 Criar layout base (store/admin), tokens visuais DRIL e componentes UI mínimos.
- [ ] E1.7 Seed: admin dev, categorias, produtos/variantes placeholder, regras de frete exemplo.
**Entrega:** app roda local, login admin funciona, banco migra/seed.

### Épico E2 — Catálogo e vitrine (Fase 4a)
**Dependências:** E1. **Responsável:** Dev + Designer.
- [ ] E2.1 Modelagem e queries de catálogo (produtos ativos, PDP por slug, variantes).
- [ ] E2.2 Home com vitrine/editorial DRIL + produtos destacados.
- [ ] E2.3 Página catálogo/listagem com filtros básicos (categoria/tamanho) se baixo custo.
- [ ] E2.4 PDP com galeria, preço, seleção de tamanho, estado sem estoque, CTA de compra.
- [ ] E2.5 Placeholders de imagem e integração de StorageProvider (local/s3).
- [ ] E2.6 SEO mínimo: metadata, OG, sitemap/robots básicos.
**CAs:** CA-MVP-01, CA-MVP-08.

### Épico E3 — Carrinho e checkout (Fase 4b)
**Dependências:** E2, E1.3. **Responsável:** Dev.
- [ ] E3.1 Carrinho server-side/session token (criar/ler/atualizar/remover).
- [ ] E3.2 UI carrinho (drawer/página) com subtotal e ações.
- [ ] E3.3 Checkout: formulário contato/endereço com validação.
- [ ] E3.4 ShippingProvider + regras por CEP/faixa/zona (Sedex/motoboy).
- [ ] E3.5 Cálculo de totais no servidor (subtotal/frete/total).
- [ ] E3.6 Criação de pedido snapshot + reserva/validação de estoque.
**CAs:** CA-MVP-02, CA-MVP-03, CA-MVP-05 (parcial).

### Épico E4 — Pagamento Mercado Pago (Fase 6a/MVP)
**Dependências:** E3, credenciais sandbox (ou mock). **Responsável:** Dev.
- [ ] E4.1 PaymentProvider interface + adapter Mercado Pago sandbox.
- [ ] E4.2 Criar preferência/checkout de pagamento e persistir transação.
- [ ] E4.3 Endpoint de webhook com verificação + idempotência (`webhook_events`).
- [ ] E4.4 Consulta/atualização de status de pagamento (fonte de verdade).
- [ ] E4.5 Página de retorno/pendência/sucesso/falha.
- [ ] E4.6 Testes com fixtures (aprovado, pendente, falho, webhook duplicado).
**CAs:** CA-MVP-04, CA-MVP-05.

### Épico E5 — Admin básico (Fase 5)
**Dependências:** E1.5, E1.3. **Responsável:** Dev.
- [ ] E5.1 Lista/criação/edição de produtos.
- [ ] E5.2 Gestão de variantes (SKU, tamanho, preço, estoque, ativo).
- [ ] E5.3 Gestão de imagens (upload S3 ou placeholder/local).
- [ ] E5.4 Lista/detalhe de pedidos + atualização de status.
- [ ] E5.5 Gestão simples de categorias.
- [ ] E5.6 Auditoria mínima (inventory_movements / status changes).
**CAs:** CA-MVP-06, CA-MVP-07.

### Épico E6 — Qualidade, segurança e lançamento (Fase 7)
**Dependências:** E2-E5. **Responsável:** QA + Dev.
- [ ] E6.1 Plano de testes por CA (`docs/qa/PLANO-DE-TESTES.md`) atualizado.
- [ ] E6.2 Testes unitários domínio (cart, pricing, shipping rules, order status).
- [ ] E6.3 Testes integração (checkout/pedido/webhook idempotente).
- [ ] E6.4 Smoke e2e (compra sandbox + admin básico).
- [ ] E6.5 Checklist segurança/LGPD/segredos.
- [ ] E6.6 Checklist de lançamento e runbook de ambiente.
**CAs:** CA-MVP-07, todos os CAs MVP.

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

## Riscos / bloqueios
- **P1 Frete motoboy (bloqueante para valores reais):** faltam áreas/CEP, preço e prazo de Curitiba/região.
- **P2 Correios direto (bloqueante de implementação):** definir se MVP usa tabela manual ou API/contrato Correios.
- **P3 Mercado Pago:** faltam conta/chaves sandbox e métodos habilitados.
- **P4 Dados legais/operacionais:** CNPJ/CPF, razão/nome exibido, política de troca, contato, endereço.
- **P5 Catálogo inicial:** produtos, tamanhos, medidas, fotos/arte.
- **P6 Domínio/produção:** só na fase de publicação.

## Próximo passo (acionar Dev)
1. Dono validar premissas P1-P5 do `docs/BRIEFING.md`.
2. DRIL Designer fechar `docs/design/DESIGN-SYSTEM.md` e `docs/design/WIREFRAMES.md` (mínimo para E1/E2).
3. **Acionar Dev para E1 (Fundação):** bootstrap Next.js+TS+Prisma+Auth+layout base, migrations/seed, `.env.example` completo, lint/typecheck/testes passando (sem implementar regras de negócio completas além do necessário ao esqueleto). 
4. Após E1, Dev segue E2→E3→E4 com PRs/commits pequenos e evidências para QA.