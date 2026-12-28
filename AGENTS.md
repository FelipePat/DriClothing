# AGENTS.md — DRIL Clothing

Regras locais deste projeto para os agentes do OpenCode (Dril, Criador, Dev, QA e especialistas).

## Contexto

- **Projeto:** DRIL Clothing (`driclothing`)
- **Descrição:** Loja virtual própria da marca DRIL streetwear com identidade visual autoral, catálogo, checkout e painel admin.
- **Template:** `marketplace` (docs) + app Next.js
- **Raiz do HD:** pasta que contém `.opencode/` e `PROJETOS.md` (pode ser `D:`, `E:` etc.). Nunca fixe letra de unidade; use caminhos relativos à raiz do projeto.

## Antes de trabalhar

1. Leia este arquivo, `PLANO.md`, `README.md` e `docs/BRIEFING.md` / `docs/ARQUITETURA.md`.
2. Leia o laudo mais recente em `docs/qa/`, se existir.

## Comandos do projeto

| Ação | Comando |
|---|---|
| Instalar | `npm install` |
| Rodar (dev) | `npm run dev` |
| Build | `npm run build` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Testar | `npm test` |
| Prisma generate | `npm run db:generate` |
| Migration | `npm run db:migrate -- --name <nome>` |
| Seed | `npm run db:seed` |

> Comandos devem funcionar a partir da raiz do projeto, sem caminho absoluto.

## Regras locais

- Siga o `AGENTS.md` da raiz do HD (princípios gerais) e as regras abaixo.
- **Criador** define briefing, arquitetura e critérios de aceite; **Dev** implementa e testa; **QA** homologa com evidências e não altera código; **Dril** cuida do índice, backup e handoff.
- Critérios de aceite só ficam concluídos após laudo do QA (`APROVADO` ou `APROVADO COM RESSALVAS`).
- Mudou o escopo? Registre em `## Decisões` no `PLANO.md` e avise o usuário.
- Não grave segredos: use `.env` local (ignorado pelo Git) e `.env.example` com nomes de variáveis sem valores reais.
- Neste HD externo USB: evite caches pesadas desnecessárias; `node_modules` é local e ignorado (não commitar).
- Nunca apague, mova em massa, faça commit/push ou rode comandos destrutivos sem confirmação explícita do usuário.
- Nomes de arquivos e pastas novos: minúsculos, sem acento, separados por hífen (exceto rotas Next.js que exigem convenção).
