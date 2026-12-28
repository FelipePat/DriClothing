# Briefing — DRIL Clothing

- **Projeto:** DRIL Clothing (`driclothing`)
- **Repo:** https://github.com/FelipePat/DriClothing
- **Criado em:** 2026-12-28
- **Atualizado em:** 2026-12-28 (Fase 2 — Criador)
- **Template:** marketplace

> Preenchido pelo **Criador** (skill `criar-briefing`). O que não foi confirmado pelo usuário aparece como **Premissa**.

## 1. Problema / oportunidade

A DRIL é uma marca de streetwear com identidade autoral (brutalista/editorial de rua), mas hoje não possui loja virtual própria pronta para operar. Os protótipos existentes (repositórios de referência) validam linguagem visual, porém não sustentam operação comercial real (catálogo administrável, checkout, pedido, pagamento, frete, admin). O projeto cria a base própria da loja para vender com controle de marca, operação e dados — sem depender de template genérico nem scaffold proprietário.

## 2. Público-alvo

- **Primário (comprador):** público urbano interessado em streetwear/autenticidade de marca, que compra pelo celular, valoriza identidade visual e espera compra simples/confiável (PT-BR, BRL).
- **Secundário (operação DRIL):** dono/operador da marca (Felipe/DRIL), que precisa cadastrar produtos, acompanhar pedidos, ajustar estoque e operar o dia a dia sem depender de desenvolvedor para tarefas básicas.
- **Terciário (futuro):** colaboradores de atendimento/operação com acesso administrativo limitado (RBAC já previsto).

## 3. Proposta de valor

Quando a loja existir, a DRIL terá um canal próprio de venda com cara de marca (não-genérico), onde o cliente compra com confiança e o operador gerencia catálogo/pedidos em um admin simples, com integrações de pagamento/frete plugáveis por adapter.

## 4. Jobs to be done (JTBD)

| Quando... | Eu quero... | Para... |
|---|---|---|
| Conheço a marca / vejo um drop | navegar pelo catálogo e entender o produto | decidir a compra sem atrito |
| Escolho uma peça | selecionar tamanho/variação e ver preço/estoque | comprar com segurança |
| Decido comprar | fechar pedido com Pix/cartão e frete claro | receber o produto sem dor de cabeça |
| Paguei | receber confirmação e acompanhar o status do pedido | saber o que está acontecendo |
| Sou o operador da DRIL | cadastrar/editar produtos, preços, estoque e imagens | manter a loja atualizada sem código |
| Recebo um pedido | ver dados do pedido/pagamento/entrega no admin | separar, enviar e dar suporte |
| Preciso trocar provider (pagamento/frete/e-mail/storage) | plugar outro adaptador | evoluir a operação sem reescrever o domínio |

## 5. Escopo

### 5.1 MVP (aprovado)

- **Catálogo público:** home, listagem/catálogo, página de produto (PDP) com variação por tamanho, preço, disponibilidade e imagens (placeholders até artes finais).
- **Carrinho + checkout:** carrinho persistente, checkout com dados do cliente/endereço, cálculo de frete, seleção de pagamento, criação de pedido.
- **Pagamento:** integração Mercado Pago em sandbox por adapter (Pix/cartão conforme capacidade do provider no sandbox; boleto tratado como capacidade do provider — **Premissa** ver seção 9).
- **Frete:** adapter com regras por CEP/faixa/zona suportando Correios direto, Sedex e motoboy Curitiba e região (cálculo por regra configurável; sem API obrigatória no MVP se tabela/manual cobrir).
- **Pedido:** criação, numeração, status, confirmação, página de confirmação/consulta básica do pedido.
- **Admin básico:** login admin (RBAC), CRUD de produtos/variantes/imagens/estoque, lista/detalhe de pedidos, atualização de status, cadastro básico de categorias.
- **Base técnica:** Next.js + TypeScript + PostgreSQL + Prisma, migrations, seed de placeholders, `.env.example`, testes mínimos, lint/typecheck.

### 5.2 Pós-MVP (aprovado como fora do MVP)

- Conta cliente completa (cadastro/login/recuperação de senha, histórico, endereços salvos).
- Cupom avançado (regras combinadas, limites complexos, campanhas).
- Coleções extras/editoriais avançadas, busca avançada, recomendações.
- Integração fiscal/nota fiscal automática.
- Multi-estoque, multi-seller, internacionalização.
- App mobile, programa de fidelidade.

### 5.3 Fora de escopo (nesta versão)

- Publicação em produção sem credenciais/aprovação explícita do dono.
- Integração real em produção (pagamento/frete/e-mail/storage) antes de homologação em sandbox.
- Criação de artes finais de estampa/ilustração (responsabilidade do dono; usar placeholders neutros).
- Marketplace multi-seller, multi-moeda, multi-idioma.
- ERP completo, fiscal automático, BI avançado.
- Importação automática de catálogo de sistemas terceiros.
- Reaproveitamento direto do scaffold Lovable dos repositórios de referência.

## 6. Métricas de sucesso

| Métrica | Alvo MVP (observável) | Como medir |
|---|---|---|
| Catálogo navegável | 100% dos produtos seed aparecem na vitrine e PDP | Teste e2e smoke + QA manual |
| Compra concluível (sandbox) | Fluxo carrinho → checkout → pagamento sandbox → pedido criado funciona ponta a ponta | Teste e2e + evidência QA |
| Consistência de pedido | Pedido persiste snapshot de item/preço/total e status correto após webhook/confirmação | Teste de integração de domínio |
| Operação admin | Operador consegue criar produto, ajustar estoque e atualizar status de pedido sem SQL | Teste e2e/admin smoke |
| Qualidade técnica | Lint, typecheck e testes automatizados passam no CI/local | Comando de teste/build |
| Segurança básica | Sem segredos no Git; rotas admin protegidas; webhooks idempotentes/validados | Checklist QA + revisão |
| Performance percebida (premissa) | Páginas públicas principais carregam de forma aceitável em mobile 4G | Lighthouse/medição manual em staging (**meta numérica a calibrar**) |
| Acessibilidade mínima | Navegação por teclado, labels, contraste base e imagens com alt | Checklist QA |

## 7. Riscos e perguntas em aberto

| Risco / pergunta | Impacto | Mitigação |
|---|---|---|
| Credenciais Mercado Pago/serviços só estarão disponíveis depois | bloqueia integração real | desenvolver por adapter + sandbox/mock; `.env.example` pronto |
| Regras de frete Curitiba/região não detalhadas (faixas de CEP, bairros, preço, prazo) | cálculo de frete impreciso | modelar regra configurável por zona/faixa; operador cadastra regras; **validar com dono** |
| Contrato real Correios (API/credencial) indefinido | risco de atraso na integração direta | MVP suporta tabela/regras Sedex + fallback manual; adapter Correios isolado |
| Catálogo inicial (quantos produtos, tamanhos, fotos) indefinido | seed e UX podem não refletir operação real | seed com placeholders representativos; admin permite cadastro real |
| Política de troca/devolução e prazo de envio não definida | risco jurídico/atendimento | publicar placeholders de política antes do lançamento; **validar com dono** |
| Boleto no Mercado Pago adiciona complexidade de compensação | pode atrasar MVP | tratar Pix/cartão como prioridade sandbox; boleto só se confirmado |
| Operação em produção sem observabilidade | falhas silenciosas | logs estruturados, webhook_events, checklist de lançamento |
| Artes finais podem chegar tarde | risco visual no lançamento | placeholders neutros com rótulo `ARTE DO DONO — PLACEHOLDER` |

## 8. Restrições

- **Prazo:** não informado. **Premissa:** desenvolvimento por fases, sem data fixa de publicação.
- **Orçamento:** pré-investimento; publicar só quando houver investimento/serviços configurados.
- **Stack aprovada:** Next.js + TypeScript + PostgreSQL + Prisma + adapters (monólito modular).
- **Deploy MVP:** Vercel + Postgres gerenciado + storage S3-compatible.
- **Operação inicial:** Brasil, PT-BR, BRL.
- **Frete inicial:** Melhor Envio (Correios/Sedex, cotação por CEP) + motoboy Curitiba e região (cliente pode optar por Correios mesmo em Curitiba). Motoboy MVP: Z1 R$15, Z2 R$20, Z3 R$28 (sede Centro Cívico; RM a detalhar).
- **Pagamento inicial:** Mercado Pago (adapter, sandbox primeiro).
- **Workspace:** HD externo USB; evitar `node_modules`/caches pesados versionados; comandos relativos à raiz do projeto.
- **LGPD:** coletar apenas dados necessários (nome, contato, endereço, CPF quando exigido pelo provider — **Premissa**); não expor dados pessoais em logs/docs/Git.
- **Segredos:** apenas em `.env` local; nunca no Git.

## 9. Premissas a validar (bloqueantes/próximas)

- **P1 (bloqueante para frete real):** dono fornecerá as regras de motoboy Curitiba/região (áreas atendidas/CEP ou bairros, preço, prazo, janela). Sem isso, MVP usa cadastro de zonas com valores placeholder configuráveis.
- **P2 (bloqueante para frete Correios):** definir se "Correios direto" no MVP será via tabela/configuração manual de Sedex (sem credencial) ou via integração API/contrato. **Premissa adotada:** MVP com cálculo por tabela/regras configuráveis + adapter pronto para API futura.
- **P3 (bloqueante para pagamento produção):** conta Mercado Pago, chaves sandbox/produção e métodos habilitados (Pix/cartão/boleto) serão fornecidos pelo dono. **Premissa adotada:** Pix e cartão como alvo inicial de sandbox; boleto opcional conforme capacidade/decisão.
- **P4:** dados fiscais/legais da loja (razão social/nome exibido, CNPJ/CPF, política de troca, contato, endereço) serão definidos antes do lançamento.
- **P5:** catálogo inicial MVP: quantidade de produtos, categorias, faixas de tamanho e tabela de medidas serão fornecidos pelo dono. **Premissa adotada:** 1 categoria principal + até 20 SKUs/variantes no seed.
- **P6:** envio de e-mails transacionais pode usar provider simples (Resend/SMTP) no pós-MVP técnico ou MVP mínimo; **premissa:** MVP registra eventos e suporta adapter, envio real só com credencial.
- **P7:** "Conta cliente completa" está fora do MVP, mas o checkout precisa identificar cliente por e-mail/pedido; **premissa:** MVP usa checkout guest + vínculo por e-mail/telefone, sem área autenticada completa.
- **P8:** preços, custos e margem não serão inventados; catálogo seed usará valores fictícios claramente marcados como `seed`.
- **P9:** domínio/URL de produção e identidade jurídica para checkout serão definidos na fase de publicação.
