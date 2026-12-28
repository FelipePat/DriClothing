# Diagnóstico de Referências — DRIL Clothing

> Data: 2026-12-28. Autor: Dril (com inspeção read-only dos 3 repositórios via `gh repo clone`).
> Escopo: análise estratégica/técnica. **Nenhum código de loja foi implementado.**

## Repositórios analisados

| Repo | Visibilidade | Stack observada | Último push | Observação |
|---|---|---|---|---|
| `FelipePat/dril-loja` | público | TanStack Start + React 19 + Vite 8 + Tailwind 4 + shadcn/Radix + Supabase + Drizzle + Nitro beta (scaffold Lovable) | 2026-12-09 | Protótipo de vitrine; produtos hardcoded; checkout simulado |
| `FelipePat/drilclothing` | privado | Idêntica à `dril-loja` (mesmos tamanhos de linguagem/arquivos) | 2026-12-22 | Cópia/fork do protótipo Lovable; homepage Vercel |
| `FelipePat/site-use-dril` | público | HTML + CSS estático (sem build) | 2026-02-13 | Manifesto/identidade mais forte; brutalista, cinza urbano, anti-template |

## 1) dril-loja / drilclothing (protótipo Lovable)

### O que existe
- Rotas: `/` (home), `/catalog`, `/manifesto`, `/sticker-map`, `/info`.
- Componentes: Header/Footer/Ticker, Hero, Manifesto, Newsletter, StickerMap, ProductCard/Grid, SizeSelector, StoreOverlays (carrinho/quick add/fit/search).
- Domínio: produtos hardcoded em `src/lib/products.ts` (3 camisetas + 1 pack stickers), preço em centavos, `UNITS_PER_PIECE=30`, sem variação real por tamanho/estoque no backend.
- Carrinho: estado em memória (React context), regras em `src/lib/cart.ts` (limite por peça, qty, subtotal). Sem persistência.
- Checkout: **simulado** (não cria pedido real).
- Signup early-access: server function + Drizzle/Supabase (`drop_signups`, insert-only).
- Design system: tokens globais + shadcn/ui + Tailwind; assets como `.asset.json`.
- Testes: Vitest + Testing Library configurados (não executados nesta análise).

### Pontos positivos (reaproveitar como referência)
- Linguagem de marca já presente: manifesto, sticker map, ticker, "ocupação/repetição", drop numerado.
- Regras de carrinho separadas em módulo testável (`cart.ts`) com limite por peça.
- Modelagem de preço em centavos (evita float).
- Componentização de vitrine (ProductCard/Grid/SizeSelector).
- Preocupação com SSR/error handling (TanStack Start/Nitro).

### Problemas / riscos
- **Scaffold Lovable**: README/AGENTS impõem restrições (não editar migrations/drizzle, não reescrever histórico), dependência de gateway/fluxo Lovable; reduz autonomia técnica.
- **Sem backend de comércio real**: sem produtos no banco, sem pedidos, sem pagamento, sem frete, sem auth de cliente, sem admin.
- **Produto hardcoded**: catálogo/estoque/SKU/variação não são administráveis.
- **Checkout simulado**: não serve para operação.
- **Supabase/Drizzle acoplados ao fluxo Lovable**; schema mínimo (só `drop_signups`).
- **Stack pesada para o estágio**: TanStack Start + Nitro beta + Vite 8 + React 19 + Radix/shadcn completo + muitas deps para uma vitrine que ainda não opera.
- **Risco de portabilidade**: `bun.lock` + overrides específicos; build depende do ecossistema escolhido.
- **Ausência de admin, RBAC, pedidos, estoque por tamanho, auditoria, integrações reais**.

## 2) site-use-dril (estático)

### O que existe
- Páginas HTML estáticas: home, camisetas/blusas/acessórios, stickers, produto_01/02, contato.
- CSS brutalista: preto/branco/cinza/verde oliva, grid duro, bordas grossas, tipografia Inter/system + Courier para preço/meta, grayscale->cor no hover, `cursor: crosshair`.
- Manifesto forte no README: "A DRIL não vende camisetas. Ela repete símbolos." / "brutalista, cinza urbano, sem poesia" / "se precisar de texto para funcionar, falhou".

### Pontos positivos (reaproveitar como referência)
- **Identidade conceitual mais autêntica** da marca (melhor norte que o protótipo Lovable).
- Direção visual com personalidade: brutalismo, repetição, anti-polimento, linguagem de rua.
- Simplicidade técnica (carrega rápido, fácil de hospedar).

### Problemas / limitações
- Sem carrinho, checkout, auth, admin, estoque, pedidos, SEO técnico, acessibilidade estruturada.
- Conteúdo duplicado/manual por página; não escala para catálogo real.
- Não preparado para operação comercial.

## Funcionalidades que merecem ser reaproveitadas (como referência)

| Item | Fonte | Como reaproveitar |
|---|---|---|
| Manifesto "repetir símbolos / ocupar espaço" | site-use-dril + dril-loja | Base da identidade verbal/visual; reescrever com curadoria |
| Linguagem brutalista (borda, cinza, grayscale, tipografia utilitária) | site-use-dril | Traduzir em tokens/componentes do design system |
| Regra de preço em centavos | dril-loja | Manter no domínio (`price_cents`) |
| Carrinho com limite por peça/drop | dril-loja | Reimplementar com testes no novo domínio |
| Separação de regras de carrinho em módulo puro | dril-loja | Padrão para domínio testável (cart/pricing/stock) |
| Componentes de vitrine (card/grid/size selector/quick add) | dril-loja | Referência de UX, reimplementar no design system próprio |
| Conceito de Drop numerado / unidades por peça | dril-loja | Modelar como `inventory_policy` + `stock_by_variant` |
| Sticker map / ticker / newsletter | dril-loja | Avaliar na home como camadas editoriais, sem poluir conversão |
| Páginas institucionais (manifesto, info) | dril-loja | Recriar com conteúdo real e SEO |

## O que NÃO reaproveitar diretamente
- Scaffold/acoplamento Lovable e suas restrições de `drizzle/`/migrations.
- Produtos hardcoded em TS.
- Checkout simulado como base de produção.
- Dependência de stack beta desnecessária.
- Cópia literal de código sem testes/contexto.
- Assets/imagens sem confirmação de licença/autoria (tratar como referência visual, não como pack reaproveitável).

## Conclusão do diagnóstico
Os dois repos TS são o mesmo protótipo de vitrine com boa intenção de marca, mas **não são base segura de produção**. O repo estático é tecnicamente limitado, porém carrega a identidade mais verdadeira da DRIL. O novo projeto deve **reconstruir** a aplicação com domínio de e-commerce real, usando os aprendizados visuais/conceituais e descartando o acoplamento de protótipo.
