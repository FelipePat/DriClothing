# Plano de Testes — DRIL Clothing (MVP)

- **Data:** 2026-12-28
- **Responsável:** QA (homologação independente)
- **Base:** `PLANO.md` (CAs MVP), `docs/ARQUITETURA.md`
- **Status:** EXECUTADO PARCIALMENTE (2026-12-29) — laudo emitido em `docs/qa/2026-12-29-laudo.md` (REPROVADO). Checks automatizados passaram; fluxo runtime com DB/MP sandbox não executado neste ambiente.

## Escopo
Homologar o MVP técnico: catálogo público, carrinho, checkout, pedido, pagamento Mercado Pago (sandbox/mock), admin básico, segurança mínima e preparação de lançamento.

## Fora de escopo (neste ciclo)
- Conta cliente completa, cupom avançado, coleções editoriais avançadas.
- Integração real com credenciais de produção.
- Teste jurídico de textos institucionais (placeholders marcados "a confirmar").

## Ambiente / pré-condições
- Node + dependências instaladas (`npm install`).
- Para fluxo completo com DB: Postgres configurado (`DATABASE_URL`), `npm run db:generate && npm run db:migrate && npm run db:seed`.
- Para pagamento sandbox: `MERCADOPAGO_ACCESS_TOKEN` (sandbox) + `APP_URL`/`NEXTAUTH_URL` configurados.
- Sem credenciais MP: validar fluxo mock (provider MOCK) e testes automatizados.

## Evidências obrigatórias
- Saída de `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Capturas/logs dos fluxos manuais (catálogo, checkout, pedido, admin, webhook).
- Registro de bugs com severidade (P0 bloqueador, P1 alto, P2 médio, P3 baixo).

## Casos por Critério de Aceite

### CA-MVP-01 — Catálogo público
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA01-01 | Home lista ativos | Abrir `/` com DB seedado | Produtos ACTIVE exibem nome, preço e imagem/placeholder |
| CA01-02 | Catálogo filtra ativos | Abrir `/catalogo` | Apenas produtos ACTIVE; filtros por categoria/coleção/tamanho/busca funcionam |
| CA01-03 | PDP por slug | Abrir `/catalogo/[slug]` de produto ativo | Exibe nome, descrição, preço, variações, disponibilidade e galeria/placeholder |
| CA01-04 | Variante sem estoque bloqueada | Selecionar variante com estoque 0 | UI bloqueia adicionar; backend recusa ação inválida |

### CA-MVP-02 — Carrinho
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA02-01 | Adicionar item | Na PDP selecionar tamanho disponível e adicionar | Item aparece no carrinho com qtd, preço unitário e subtotal |
| CA02-02 | Persistência | Adicionar item, recarregar página/navegar | Carrinho persiste no mesmo navegador (cookie/session token) |
| CA02-03 | Alterar/remover | Alterar quantidade e remover item | Subtotal/total recalculados corretamente (centavos) |
| CA02-04 | Revalidação no checkout | Deixar item no carrinho e tornar variante indisponível/sem estoque | Checkout bloqueia com mensagem clara |

### CA-MVP-03 — Checkout e frete
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA03-01 | Validação server-side | Enviar checkout com campos inválidos (CEP/email/telefone) | Erro de validação; pedido não criado |
| CA03-02 | Frete disponível | Informar CEP com regra (ex.: 80030-000, 81500-000, 83500-000) | Retorna opção de frete válida (motoboy Z1/Z2/Z3 conforme regra) |
| CA03-03 | CEP fora de área | Informar CEP sem cobertura motoboy (ex.: 01001-000) | Estado "frete indisponível" claro; página não quebra |
| CA03-04 | Total com frete | Selecionar frete e revisar resumo | Total = subtotal + frete - desconto (centavos) |
| CA03-05 | Métodos suportados | Cotar CEPs elegíveis | Suporta `MOTOBOY` e `SEDEX/Melhor Envio` quando configurado; fallback "a cotar" sem token MP/ME não inventa preço |

### CA-MVP-04 — Pagamento Mercado Pago (sandbox/mock)
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA04-01 | Criar pagamento | Finalizar checkout | Pedido criado `PENDING_PAYMENT` com referência de pagamento (MP sandbox ou MOCK) |
| CA04-02 | Aprovação | Confirmar pagamento (sandbox ou simulação MOCK) | Pedido vira `PAID` / `payment_status=PAID` |
| CA04-03 | Idempotência webhook | Reenviar mesmo `event_id` ao webhook | Sem duplicar efeito/erro; resposta idempotente |
| CA04-04 | Falha/pendência | Simular falha/pendência | Pedido não marcado como pago; estado correto exibido |

### CA-MVP-05 — Pedido
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA05-01 | Snapshot do pedido | Criar pedido com itens | Número único legível, itens snapshot, endereço snapshot e totais persistidos |
| CA05-02 | Página de confirmação/retorno | Abrir `/pedido/[number]` e `/pedido/[number]/retorno` | Exibe número, resumo, total e status de pagamento |
| CA05-03 | Transições inválidas | Tentar transição inválida (teste unitário + admin) | Domínio rejeita transição inválida |

### CA-MVP-06 — Admin básico
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA06-01 | Proteção de rota | Acessar `/admin` sem login | Redireciona/bloqueia |
| CA06-02 | CRUD catálogo | Logar admin; criar/editar produto, variante, imagem | Dados persistem; validação e RBAC aplicados |
| CA06-03 | Lista/detalhe pedidos | Abrir `/admin/pedidos` e detalhe | Lista pedidos; detalhe mostra itens, cliente/contato, endereço, pagamento e status |
| CA06-04 | Atualização status | Alterar status/fulfillment por transição válida | Atualiza com sucesso; transição inválida é rejeitada |
| CA06-05 | RBAC não-admin | Usuário sem role admin tenta acessar/admin action | Bloqueio 401/403/redirect (sem executar ação) |

### CA-MVP-07 — Base técnica e segurança mínima
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA07-01 | Migrations/seed | Rodar migrate + seed em banco limpo | Schema sobe; seed cria admin dev e catálogo placeholder |
| CA07-02 | Segredos/env | Verificar `.env.example` e `.gitignore` | Variáveis listadas; `.env` não versionado; sem segredo no git |
| CA07-03 | Qualidade técnica | Rodar lint/typecheck/test/build | Todos passam no comando documentado |
| CA07-04 | Validação server-side | Enviar payload inválido em checkout/auth/admin | Rejeitado com erro controlado |
| CA07-05 | Logs/webhooks | Inspecionar logs/respostas de webhook | Sem segredos/PII desnecessária exposta |

### CA-MVP-08 — Identidade visual aplicada (MVP)
| ID | Caso | Passos | Resultado esperado |
|---|---|---|---|
| CA08-01 | UI DRIL | Navegar home/catálogo/PDP/admin | Visual coerente com tokens DRIL (P&B/cinza/oliva), sem template genérico |
| CA08-02 | Placeholders | Ver imagens sem arte final | Rótulo `ARTE DO DONO — PLACEHOLDER` / placeholder neutro substituível |
| CA08-03 | Responsividade | Testar mobile 320px+ e desktop | Fluxo de compra legível e utilizável |

## Smoke E2E manual mínimo (antes do laudo)
1. Admin login → criar produto/variante/imagem → ver no catálogo.
2. Cliente adiciona item → carrinho → checkout → cotação frete → cria pedido.
3. Pagamento MOCK aprovado e falho (ou MP sandbox).
4. Webhook repetido não duplica efeito.
5. Admin abre pedido e atualiza status válido.

## Critérios de laudo
- **APROVADO:** todos os CAs MVP passam sem P0/P1.
- **APROVADO COM RESSALVAS:** sem P0, com P1/P2 mitigáveis e aceitos pelo dono.
- **REPROVADO:** qualquer P0, falha de segurança grave, ou CA crítico sem evidência.

## Observações
- Este documento é o plano de QA; o laudo deve ser criado separadamente em `docs/qa/AAAA-MM-DD-laudo.md`.
- Não marcar CAs como homologados no `PLANO.md` sem laudo do QA.
