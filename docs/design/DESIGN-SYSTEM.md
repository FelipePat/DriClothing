# Design System — DRIL Clothing (MVP)

> Status: **Fase 2 — especificação para implementação** (2026-12-28)  
> Stack alvo: Next.js + TypeScript + Tailwind + componentes próprios; Radix/shadcn **pontual** para acessibilidade (dialog, dropdown, tabs, toast/alert onde fizer sentido).  
> Princípio: anti-template, brutalista/editorial, mas **operável e acessível**.

## 1. Tokens

### 1.1 Cor

```css
:root {
  /* Base */
  --ink-950: #0A0A0A;
  --ink-900: #141413;
  --paper-50: #F2F0EB;
  --paper-100: #E8E6E0;
  --concrete-700: #3D3D3A;
  --concrete-500: #6A6A66;
  --concrete-400: #8C8C87;
  --concrete-200: #D6D5D0;

  /* Accent (tático) */
  --olive-600: #5E6B3C;
  --olive-700: #4A5630;
  --olive-100: #E6E9DD;

  /* Feedback */
  --danger-600: #B83A2D;
  --danger-100: #F6E4E2;
  --success-600: #3F6A4A;
  --success-100: #E3ECE5;
  --warn-600: #A06A1A;

  /* Semânticos */
  --bg: var(--paper-50);
  --bg-inverse: var(--ink-950);
  --surface: #FBFAF7;
  --surface-alt: var(--paper-100);
  --text: var(--ink-950);
  --text-muted: var(--concrete-700);
  --text-inverse: var(--paper-50);
  --border: var(--ink-950);
  --border-muted: var(--concrete-200);
  --focus: var(--olive-600);
  --link: var(--ink-950);
  --link-hover: var(--olive-700);
}
```

**Uso**
- Texto principal em `--text` sobre `--bg` (contraste alto).
- `--olive-600` apenas para foco, badge tática, link/estado ativo, detalhe de campanha.
- Erro/sucesso sempre com ícone/texto, não só cor.

### 1.2 Tipografia

| Token | Valor (desktop / mobile) | Uso |
|---|---|---|
| `--font-display` | Anton (OFL), fallback Impact/Arial Black | hero, títulos de impacto |
| `--font-body` | IBM Plex Sans (OFL), fallback Arial/Helvetica | UI, corpo, botões |
| `--font-mono` | IBM Plex Mono (OFL), fallback Courier New | preço, SKU, meta, etiquetas |
| `--text-hero` | 72px/64px / 44px/40px | H1 hero |
| `--text-h1` | 48px/44px / 34px/32px | título de página |
| `--text-h2` | 32px/32px / 26px/26px | seção |
| `--text-h3` | 22px/26px / 20px/24px | card/bloco |
| `--text-body` | 16px/26px | corpo |
| `--text-sm` | 14px/22px | apoio |
| `--text-meta` | 12px/16px | etiqueta/mono |
| `--track-display` | 0.03em | display uppercase |
| `--track-meta` | 0.06em | meta uppercase |

**Regras**
- Display: uppercase, peso 400 (Anton) / 600 (Oswald), sem letter-spacing negativo.
- Corpo: peso 400/500/700; sem uppercase em parágrafos longos.
- Botões/labels: 14–16px, peso 500/700, uppercase opcional em CTA primário.

### 1.3 Espaço

Escala base 4px (multiplicador Tailwind-friendly):

| Token | px | Uso |
|---|---:|---|
| `space-1` | 4 | micro |
| `space-2` | 8 | ícone/texto |
| `space-3` | 12 | compacto |
| `space-4` | 16 | padrão |
| `space-6` | 24 | bloco |
| `space-8` | 32 | seção interna |
| `space-12` | 48 | seção |
| `space-16` | 64 | dobra |
| `space-24` | 96 | respiro editorial |

### 1.4 Grid e layout

| Token | Valor |
|---|---|
| Container max | `1280px` (loja) / `1440px` (admin tabela) |
| Colunas | 12 desktop, 8 tablet, 4 mobile |
| Gutter | 24px desktop / 16px mobile |
| Margem lateral | 24px desktop / 16px mobile |
| Breakpoints | `sm 640`, `md 768`, `lg 1024`, `xl 1280` |
| Seção vertical | 64–96px desktop / 40–56px mobile |

### 1.5 Borda, raio, sombra

| Token | Valor | Uso |
|---|---:|---|
| `radius-none` | 0 | padrão DRIL (botão, card, input) |
| `radius-sm` | 2px | exceção técnica (chip pequeno) |
| `border-1` | 1px solid | padrão |
| `border-2` | 2px solid | CTA/destaque/estado ativo |
| `shadow-none` | none | padrão |
| `shadow-hard` | `4px 4px 0 0 #0A0A0A` | hover editorial opcional (usar pouco) |

Regra: evitar cantos arredondados “app fofo”. Preferir corte seco.

### 1.6 Motion

| Token | Valor | Uso |
|---|---:|---|
| `duration-fast` | 120ms | hover/foco |
| `duration-base` | 180ms | dropdown/accordion |
| `duration-slow` | 280ms | modal/drawer |
| `ease-standard` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | geral |
| `ease-sharp` | `cubic-bezier(0.4, 0, 1, 1)` | saída |

**Regras**
- Motion funcional, curto. Sem bounce/playful.
- Hover: deslocamento 1–2px, inversão de cor, sublinhado ou sombra hard. Não “flutuar”.
- Respeitar `prefers-reduced-motion: reduce` (desativar deslocamentos/transições não essenciais).

## 2. Componentes (MVP)

Cada componente deve ter: variantes, estados, responsivo, acessibilidade, conteúdo realista/placeholder.

### 2.1 Botão (`Button`)

| Variante | Uso | Visual |
|---|---|---|
| Primary | CTA principal (Comprar, Finalizar) | bg `ink-950`, texto `paper-50`, borda preta |
| Secondary | ação secundária | bg transparente, borda preta, texto preto |
| Ghost | ação terciária | sem borda, underline no hover |
| Danger | ação destrutiva admin | bg `danger-600` |

**Estados:** default, hover (inverte ou oliva no detalhe), focus (outline 2px oliva + offset 2px), active (translateY 1px), loading (spinner + label mantém largura), disabled (concrete-200, sem sombra, cursor not-allowed).  
**Acessibilidade:** botão real `<button>`, label clara, loading com `aria-busy`.

### 2.2 Link / Navegação

- Link inline: sublinhado, cor `ink-950`, hover `olive-700`.
- Nav: uppercase pequena, tracking leve, estado ativo com barra/sublinhado 2px.
- Breadcrumb: mono/pequeno, separador `/`.

### 2.3 Campo de formulário (`Input`, `Select`, `Textarea`)

- Borda 1px preta; fundo `paper-50`; label acima (sempre visível).
- Placeholder é dica, não label.
- Estados: default, focus (borda 2px oliva), filled, error (borda danger + mensagem), disabled.
- Mensagem de erro: texto curto abaixo, `role="alert"` quando surgir.
- Select de tamanho (PDP): botões de opção com estado selecionado/indisponível.

### 2.4 Card de produto (`ProductCard`)

**Conteúdo:** imagem (4:5), nome, preço, selo opcional, status de estoque.  
**Estrutura:** imagem dominante; meta abaixo; borda opcional; hover troca para 2ª imagem (se houver) sem esconder info.  
**Estados:** default, hover, esgotado (badge + imagem levemente dessaturada + CTA desabilitado), poucas unidades.  
**Acessibilidade:** card inteiro clicável via link no nome/imagem; preço com texto real.

### 2.5 Badge / Selo

Variantes: `Novo`, `Esgotado`, `Poucas unidades`, `Drop`, `Frete local`.  
Visual: mono, 11–12px, borda 1px, padding 4x8. Oliva só para destaque positivo/tático.

### 2.6 Galeria de produto (PDP)

- Desktop: imagem principal + thumbnails verticais/horizontais.
- Mobile: carrossel com swipe + indicadores + contador.
- Zoom por clique/lightbox acessível (Esc fecha, foco preso).
- Placeholder: `ARTE DO DONO — PLACEHOLDER` com proporção 4:5.

### 2.7 Seletor de tamanho/variante

- Botões tipo pill/quadrado seco, alvo >=44px.
- Estados: disponível, selecionado (bg preto/texto papel), indisponível (riscado/disabled, ainda legível), foco.
- Mostrar guia de medidas (link/modal).

### 2.8 Carrinho (drawer + página)

- Drawer lateral (desktop/mobile) com resumo rápido; página `/carrinho` para revisão completa.
- Item: imagem, nome, variante, preço unitário, qty, remover.
- Qty stepper com botões +/- e input numérico.
- Estados: vazio (mensagem + CTA “Ver catálogo”), estoque insuficiente, atualização de valor.

### 2.9 Resumo de pedido (`OrderSummary`)

- Linhas: subtotal, frete (calculado/pendente), desconto, total.
- Total com destaque tipográfico.
- Mostrar prazo/forma de frete selecionada.
- Checkout: sempre visível (desktop lateral sticky; mobile bloco antes do pagamento).

### 2.10 Header / Footer

**Header:** logo/wordmark esquerda, nav central/direita, ícones busca/conta/carrinho. Fundo papel ou preto (por contexto), borda inferior. Mobile: menu drawer.  
**Footer:** links institucionais, contato, Instagram/WhatsApp, política, CEP/base Curitiba, selos de pagamento (neutros), copyright. Sem poluição.

### 2.11 Banners/editorial

- Hero de campanha: imagem/placeholder + título display + subtítulo curto + CTA.
- Tarja de manifesto: texto repetido ou frase curta (ticker opcional, desativável/reduzido com motion).
- Bloco de drop: contagem/numeração só se real; caso contrário, “Arquivo 01” estático.

### 2.12 Tabela/admin

- Visual limpo, denso, bordas suaves, fundo claro.
- Estados: loading skeleton, vazio, erro, seleção.
- Ações por linha claras (ver/editar). Sem linguagem de campanha.

### 2.13 Feedback

- Toast/alert: sucesso, erro, aviso. Texto direto.
- Inline validation: perto do campo.
- Página de confirmação: número do pedido, resumo, próximos passos.

## 3. Layouts por tipo

| Layout | Uso | Regras |
|---|---|---|
| Editorial | home, coleção, manifesto | pode quebrar grid, imagem grande, tipografia display |
| Commerce | catálogo, PDP | grid previsível, compra rápida, dados claros |
| Transactional | carrinho, checkout, confirmação | neutro, sem distração, foco em confiança |
| Admin | CRUD/pedidos | denso, funcional, acessível |

## 4. Iconografia e imagem

- Ícones: Lucide (stroke 1.5–2px), monocromáticos.
- Tamanhos: 16/20/24px.
- Imagens: sempre com `alt`; produto com descrição objetiva; decorativa com `alt=""`.
- Placeholder asset: bloco SVG/HTML com texto `ARTE DO DONO — PLACEHOLDER` e proporção.

## 5. Acessibilidade (checklist de implementação)

- [ ] Contraste AA validado nos pares texto/fundo.
- [ ] Foco visível consistente (`:focus-visible`).
- [ ] Navegação por teclado completa (menu, drawer, modal, galeria).
- [ ] `aria-label` em botões de ícone.
- [ ] Erros de formulário associados por `aria-describedby`.
- [ ] Alvos 44x44px.
- [ ] Headings em ordem (H1 único por página).
- [ ] Skip link “Ir para conteúdo”.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Texto/CTA não dependem apenas de hover.

## 6. Exemplos de uso (micro)

**CTA PDP**
```txt
[COMPRAR AGORA] (primary, full width mobile)
R$ 189,90  |  Pix ou cartão  |  Frete por CEP
```

**Card produto**
```txt
[ARTE DO DONO — PLACEHOLDER 4:5]
DRIL / CAMISETA ARQUIVO 01
R$ 189,90
[P] [M] [G] [GG]
```

**Aviso de estoque**
```txt
Poucas unidades — tamanho M
```

**Erro de checkout**
```txt
Não foi possível calcular o frete para este CEP. Revise o CEP ou escolha retirada/motoboy (Curitiba e região).
```

## 7. Handoff para Dev

- Implementar tokens como CSS variables/Tailwind theme.
- Componentes próprios em `src/components/ui` e `src/components/store`.
- Radix apenas onde acessibilidade for complexa (Dialog, Select, Tabs, Accordion).
- Placeholders em `public/placeholders/` com nomes estáveis (ex.: `produto-45.webp`, `campanha-169.webp`).
- Não hardcodear artes finais; usar props/config.