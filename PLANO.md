# Plano: DRIL Clothing — E-commerce

- **Status:** ativo
- **Prioridade:** alta
- **Template:** `marketplace` (base docs) + planejamento de produto digital
- **Slug:** `driclothing`
- **Criado em:** 2026-12-28
- **Atualizado em:** 2026-12-28
- **Repo alvo:** https://github.com/FelipePat/DriClothing.git (vazio; sem push feito)

## Objetivo
Construir a loja virtual própria da DRIL com identidade visual autoral (streetwear/arte urbana), experiência de compra profissional e base técnica pronta para operação comercial. Desenvolvimento antecipado; publicação quando houver investimento/serviços configurados.

## Critérios de aceite (projeto completo — futuros)
- [ ] CA1: Catálogo público com produtos, variações por tamanho, preço, estoque e imagens (placeholders até artes finais).
- [ ] CA2: Carrinho persistente e checkout funcional em sandbox (pagamento + frete por adaptador).
- [ ] CA3: Área do cliente com cadastro/login/recuperação de senha e histórico de pedidos.
- [ ] CA4: Admin protegido por RBAC para produtos, estoque, pedidos, clientes, categorias/coleções e cupons.
- [ ] CA5: Integrações reais plugáveis (pagamento/frete/e-mail/storage) via adapters, sem segredo no Git.
- [ ] CA6: Testes automatizados (domínio + smoke e2e), lint/typecheck passando.
- [ ] CA7: SEO/performance/acessibilidade mínimos e checklist de lançamento documentado.
- [ ] CA8: Identidade visual DRIL aplicada com design system documentado; artes do dono substituíveis sem refatoração.

## Escopo
- **Entra:** diagnóstico referências, arquitetura, design system, loja pública, admin, domínio de e-commerce, integrações por adaptador, docs e QA.
- **Não entra (agora):** implementação antes da aprovação da Entrega 1; artes finais (dono); integrações reais em produção sem credenciais/aprovação; publicação.
- **Premissas:** operação inicial BR (PT-BR, BRL, Pix/cartão/boleto conforme provider); catálogo pequeno/médio; 1 marca; sem marketplace multi-seller.

## Backlog / Fases

### Fase 1 — Diagnóstico (CONCLUÍDA - Entrega 1)
- [x] Analisar 3 repos de referência (dril-loja, drilclothing, site-use-dril).
- [x] Comparativo técnico e reaproveitamento.
- [x] Proposta de arquitetura/stack.
- [x] Estrutura inicial proposta para DriClothing.
- [x] Proposta de identidade visual digital.
- [x] Definição do agente DRIL DESIGNER (`.opencode/agents/dril-designer.md`).
- [x] Roadmap + custos/complexidade.
- [ ] **Aprovação do dono** das decisões pendentes.

### Fase 2 — Planejamento (após aprovação)
- [ ] Briefing detalhado (`docs/BRIEFING.md`).
- [ ] Arquitetura final + ADRs (`docs/ARQUITETURA.md`).
- [ ] Design system e wireframes (`docs/design/`).
- [ ] Backlog detalhado por épico + critérios de aceite por feature.
- [ ] Definir provedor alvo (pagamento/frete/hospedagem) para contratos de adapter.

### Fase 3 — Fundação
- [ ] Bootstrap do app (Next.js/TS), lint/test/build.
- [ ] Banco + migrations + seed de placeholders.
- [ ] Auth + RBAC + área admin protegida.
- [ ] Componentes base/design tokens.

### Fase 4 — Loja
- [ ] Home, catálogo, categoria/coleção, PDP.
- [ ] Carrinho, checkout, cálculo de frete (adapter/mock).
- [ ] Conta cliente, pedidos.

### Fase 5 — Administração
- [ ] CRUD produtos/variantes/imagens/estoque.
- [ ] Pedidos, clientes, cupons, indicadores básicos.

### Fase 6 — Integrações
- [ ] Pagamento sandbox.
- [ ] Frete sandbox/tabela.
- [ ] E-mails transacionais.
- [ ] Analytics/SEO técnico.

### Fase 7 — Qualidade e publicação
- [ ] Testes, segurança, responsivo, performance.
- [ ] Checklist de lançamento.
- [ ] Configuração produção (somente com aprovação).

## Decisões
- 2026-12-28: Não desenvolver loja na Entrega 1; entregar diagnóstico/plano. (dono)
- 2026-12-28: Não alterar os 3 repos de referência. (regra)
- 2026-12-28: Artes finais são do dono; usar placeholders neutros. (dono)
- 2026-12-28: Criado agente `dril-designer` no workspace. (Dril)
- 2026-12-28: Stack APROVADA: Next.js + TypeScript + PostgreSQL + Prisma + adapters (monólito modular). (dono)
- 2026-12-28: Deploy MVP APROVADO: Vercel + Postgres gerenciado + storage S3-compatible. (dono)
- 2026-12-28: Pagamento inicial APROVADO: Mercado Pago (adapter, sandbox primeiro). (dono)
- 2026-12-28: Frete inicial APROVADO: Correios direto + Sedex + motoboy Curitiba e região (regras por CEP/faixa/zona). (dono)
- 2026-12-28: Escopo MVP APROVADO: catálogo + checkout + pedido + admin básico. Pós-MVP: conta cliente completa, cupom avançado, coleções extras. (dono)
- 2026-12-28: Direção visual APROVADA: brutalista/editorial de rua, anti-template, P&B + cinza + oliva, placeholders neutros; inspiração: obeyclothing.com.br (referência de atitude/editorial, não cópia). (dono)
- 2026-12-28: Slug/pasta local definido como `driclothing` (igual ao repo). (dono)
- 2026-12-28: Repo GitHub `FelipePat/DriClothing`: iniciar estrutura/documentação após aprovação explícita de push. (dono)

## Próximo passo
Decisões 1-9 aprovadas. Falta: confirmar início da estrutura/docs no repo GitHub `DriClothing` e detalhar inspirações do agente DRIL DESIGNER. Depois acionar **Criador** (Fase 2) e **DRIL Designer** (design system).
