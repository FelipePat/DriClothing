# DRIL Clothing

Loja virtual própria da marca **DRIL** (streetwear), com identidade visual autoral brutalista/editorial de rua.

> Status: **planejamento aprovado (Entrega 1 + decisões)**. Loja **não implementada** ainda.

## Resumo

- **Repo oficial:** https://github.com/FelipePat/DriClothing
- **Projeto local (workspace):** `Projetos/2026/driclothing`
- **Stack aprovada:** Next.js + TypeScript + PostgreSQL + Prisma + adapters (monólito modular)
- **Deploy MVP:** Vercel + Postgres gerenciado + storage S3-compatible
- **Pagamento inicial:** Mercado Pago (adapter, sandbox primeiro)
- **Frete inicial:** Correios direto + Sedex + motoboy Curitiba e região
- **MVP:** catálogo + checkout + pedido + admin básico

## Princípios

- Não parecer loja genérica/template.
- Artes finais de estampa/ilustração são do dono; usar placeholders neutros (`ARTE DO DONO — PLACEHOLDER`).
- Segredos só em `.env` local (ignorado). Ver `.env.example`.
- Sem integração real em produção sem credenciais/aprovação.

## Estrutura

```text
.
├── AGENTS.md
├── PLANO.md
├── README.md
├── .env.example
├── docs/
│   ├── BRIEFING.md
│   ├── ARQUITETURA.md
│   ├── DIAGNOSTICO-REFERENCIAS.md
│   ├── design/
│   │   ├── IDENTIDADE-VISUAL.md
│   │   ├── DESIGN-SYSTEM.md
│   │   ├── WIREFRAMES.md
│   │   └── REFERENCIAS.md
│   ├── adr/
│   └── qa/
│       └── PLANO-DE-TESTES.md
├── catalogo/            # apoio de catálogo/comercial (template marketplace)
├── financeiro/
├── operacao/
├── integracoes/
├── pdp/
├── prisma/              # schema/migrations (quando iniciar implementação)
├── public/
│   └── placeholders/
├── src/                 # app (quando iniciar implementação)
│   ├── app/
│   ├── modules/
│   ├── components/
│   ├── lib/
│   └── server/
└── tests/
    ├── unit/
    └── e2e/
```

## Documentação-chave

- Plano: `PLANO.md`
- Diagnóstico das referências: `docs/DIAGNOSTICO-REFERENCIAS.md`
- Arquitetura aprovada (base): `docs/ARQUITETURA.md`
- Design: `docs/design/`

## Como trabalhar (fluxo DRIL)

1. **Criador**: briefing + arquitetura final + backlog/CA.
2. **DRIL Designer**: identidade visual + design system + wireframes.
3. **Dev**: implementação por feature pequena + testes.
4. **QA**: homologação independente com evidências.
5. **Dril**: índice, backup, handoff, aprovação de push.

## Git

- `git push` só com confirmação explícita do dono.
- Não commitar `.env`, credenciais, tokens, dados pessoais de clientes.
