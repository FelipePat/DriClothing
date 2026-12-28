# DRIL Clothing

> Loja virtual propria da marca DRIL streetwear com identidade visual autoral, catalogo, checkout e painel admin.

| Campo | Valor |
|---|---|
| Template | `marketplace` |
| Pasta | `Projetos/2026/dril-clothing` |
| Criado em | 2026-12-28 |
| Responsável | agente **Marketplace** (`marketplace`) |

## Sobre

Projeto de loja online / marketplace: catálogo e precificação, páginas de produto (PDP) com SEO honesto, operação (pagamentos, frete, trocas, LGPD), integrações com plataformas e memória de cálculo financeiro.

## Fluxo do agente `marketplace`

1. `market-catalogo` — estrutura `catalogo/CATALOGO.md` (e `catalogo/catalogo.csv`) e a memória de cálculo em `financeiro/PRECIFICACAO.md`.
2. `market-pdp` — título, descrição, benefícios, ficha técnica, FAQ, imagens e SEO em `pdp/<sku>.md`.
3. `market-operacao` — `operacao/OPERACAO.md` e `operacao/CHECKLIST-LANCAMENTO.md`.
4. `market-integracoes` — especificação e código em `integracoes/` (APIs/webhooks; segredos só em `.env`).

## Estrutura

```text
.
├── AGENTS.md
├── PLANO.md
├── README.md
├── docs/
│   ├── BRIEFING.md
│   ├── ARQUITETURA.md
│   └── qa/
├── catalogo/
│   ├── CATALOGO.md      visão geral do catálogo
│   └── catalogo.csv     planilha simples (SKU, nome, custo, preço, estoque...)
├── financeiro/
│   └── PRECIFICACAO.md  fórmula, taxas informadas e memória de cálculo
├── pdp/                 um arquivo <sku>.md por produto
├── operacao/
│   ├── OPERACAO.md
│   └── CHECKLIST-LANCAMENTO.md
└── integracoes/         uma especificação por plataforma + código/testes (se houver)
```

## Regras de ouro

- **Nada de números inventados:** custos, taxas, prazos, comissões e impostos variam por plataforma, categoria e regime. Use o que o usuário informou, consulte a fonte oficial ou marque `a confirmar`.
- **Copy honesta:** sem promessas não comprovadas, selos inventados, escassez falsa ou características que o produto não tem.
- **LGPD/CDC:** colete só os dados necessários; direito de arrependimento em compras online no Brasil (CDC art. 49) e demais pontos são orientação geral — recomende validação profissional quando o risco for relevante.
- **Segredos:** tokens de API só em `.env` local (ignorado pelo Git); `.env.example` lista apenas os nomes. Nada de produção/publicação sem autorização explícita.

## Como testar

- Catálogo: confira se todo SKU em `catalogo/catalogo.csv` tem linha em `catalogo/CATALOGO.md` e `financeiro/PRECIFICACAO.md` sem campos `a confirmar` críticos.
- Integrações: se houver código em `integracoes/`, rode os testes locais (mocks, sem chamar API real) documentados no README da integração.
