# Identidade Visual — DRIL Clothing

> Status: **Fase 2 (direção detalhada para implementação)** — 2026-12-28  
> Dono: aprova direção. **Artes finais (estampas, ilustrações, fotos de campanha, símbolos finais, logo final) são do dono.**  
> Referência declarada: `https://obeyclothing.com.br/` (atitude/editorial/confiança de e-commerce) — **inspiração de princípios, nunca cópia**.

## 1. Norte visual

- **Posicionamento visual:** streetwear autoral, presença de rua, arquivo urbano, editorial cru.
- **Estética:** brutalista/editorial de rua, anti-template, direta, física (papel, muro, concreto, impressão).
- **Sensação:** autenticidade, atitude, exclusividade, repetição de símbolo, tensão controlada.
- **Teste da marca:** “isso poderia existir colado num poste há 10 anos sem assinatura?” Se sim, está perto. Se parecer interface SaaS ou vitrine polida de luxo, está errado.

## 2. Princípios de direção

1. **Símbolo antes de enfeite.** O elemento gráfico precisa carregar intenção. Efeito sem conceito é ruído.
2. **Cru com legibilidade.** Atitude não pode prejudicar leitura, compra ou confiança.
3. **Repetição com intenção.** Motivos recorrentes (tarja, selo, grid, numeração, placeholder de arte) criam identidade; repetição aleatória cria poluição.
4. **Arte do dono é sagrada.** O sistema visual enquadra a arte; não compete com ela e não a inventa.
5. **E-commerce real.** A loja precisa parecer confiável: preço, tamanho, frete, prazo, pagamento e CTA sempre claros.
6. **Anti-template, não anti-usabilidade.** Quebrar o grid só em pontos editoriais; fluxo de compra permanece previsível.
7. **Materialidade digital.** UI com sensação de impresso/etiqueta/cartaz: bordas, contraste, blocos, granulação sutil, margens conscientes.

## 3. Personalidade e tom

| Dimensão | DRIL é | DRIL não é |
|---|---|---|
| Voz visual | seca, direta, urbana, assertiva | hype corporativo, engraçadinha, infantil |
| Postura | independente, de rua, autoral | luxury polido, massificado, genérico |
| Composição | editorial, dura, objetiva | decorativa, rebuscada, “clean startup” |
| Confiabilidade | clara no checkout/produto | confusa, misteriosa em dados críticos |
| Exclusividade | por atitude e tiragem/símbolo | por preço alto aparente ou verniz |

**Microcopy funcional (UI):** curta, sem gíria forçada.
- Bom: “Adicionar ao carrinho”, “Calcular frete”, “Poucas unidades”, “Esgotado”, “Ver coleção”.
- Evitar: “Garanta já o seu drip”, “Oferta imperdível”, “Amamos você”.
- Tom de marca (manifesto/campanha): pode ser mais seco/poético-curto, desde que não atrapalhe ação.

## 4. Sistema cromático

Base P&B dominante, cinza concreto para estrutura, oliva/verde “tinta” como acento tático (sinalização, foco, estado ativo, selo). O oliva nunca vira “tema verde”.

| Token | Hex | Uso | Regra |
|---|---:|---|---|
| `ink-950` | `#0A0A0A` | fundo principal, texto forte, blocos | base primária |
| `paper-50` | `#F2F0EB` | fundo claro/editorial, áreas de respiro | alternativa ao branco puro |
| `concrete-700` | `#3D3D3A` | texto secundário, borda forte | suporte |
| `concrete-400` | `#8C8C87` | borda, metadata, divisores | não usar para texto pequeno |
| `concrete-200` | `#D6D5D0` | linhas, fundos sutis | estrutura leve |
| `olive-600` | `#5E6B3C` | acento tático, foco, selo, link ativo | máx. ~5-10% da tela |
| `olive-700` | `#4A5630` | hover do acento em fundo claro | manter contraste |
| `danger-600` | `#B83A2D` | erro/estoque crítico | uso funcional |
| `success-600` | `#3F6A4A` | confirmação | uso funcional |

**Regras de cor**
- 70% preto/papel, 20% cinza, 10% oliva/sinalização (aprox.).
- Sem gradientes “tech”, sem neon, sem roxo/azul SaaS.
- Fotos podem ser P&B por padrão; cor entra quando a peça/arte exigir ou em detalhe controlado.
- Nunca usar oliva como cor de texto longo sobre fundo claro sem validar contraste.

## 5. Tipografia

Objetivo: impacto editorial + leitura operacional. Licenças devem ser compatíveis (SIL/OFL ou licença comercial verificada antes do uso final).

| Papel | Sugestão principal (licença) | Fallback | Uso |
|---|---|---|---|
| Display / manchete | **Anton** (OFL, Google Fonts) ou **Oswald** (OFL) para versão mais contida | Impact, Arial Black, sans-serif | hero, títulos de coleção, chamadas |
| Corpo/UI | **IBM Plex Sans** (OFL) | Arial, Helvetica, sans-serif | texto, botões, formulários, PDP |
| Meta/técnica | **IBM Plex Mono** (OFL) ou sistema mono | Courier New, monospace | preço, SKU, tamanho, etiqueta, dados |

**Regras tipográficas**
- Manchetes: caixa alta, tracking levemente aberto (`0.02–0.06em`), line-height compacto (`0.9–1.05`).
- Corpo: frase normal (não tudo em caixa alta), line-height `1.45–1.6`.
- Meta: caixa alta opcional, tamanho menor, tracking `0.04–0.08em`.
- Hierarquia por tamanho/peso/contraste; evitar muitos pesos (Regular/Medium/Bold bastam).
- Não usar fontes script, serifas luxuosas ou display “decorativa” genérica.

## 6. Fotografia, imagem e tratamento

**Direção de fotografia (quando houver fotos do dono)**
- Contexto: rua, concreto, metal, muro, estúdio cru, luz dura ou luz natural direta.
- Enquadramento: recortes ousados, detalhe de tecido/estampa, corpo em movimento, postura real.
- Edição: contraste médio-alto, granulação leve opcional, P&B ou cor dessaturada.
- Evitar: banco de imagem sorridente, lifestyle artificial, fundo infinito “e-commerce genérico” como única linguagem.

**Tratamento de produto (PDP/catálogo)**
- Primeira imagem: produto legível, fundo neutro (papel/concreto claro) ou recorte limpo.
- Imagens seguintes: detalhe, uso no corpo, contexto de rua/campanha.
- Consistência de proporção por grade (4:5 catálogo; 1:1 detalhe opcional).
- Zoom acessível; não esconder defeito/caimento com edição enganosa.

**Placeholders (obrigatório)**
- Bloco neutro cinza/papel com borda e rótulo: `ARTE DO DONO — PLACEHOLDER`.
- Pode incluir subtipo: `FOTO DE CAMPANHA — PLACEHOLDER`, `ARTE DE ESTAMPA — PLACEHOLDER`.
- Nunca usar imagem de terceiros como “arte da DRIL”.
- Troca por asset/URL/config, sem refatorar componente.

## 7. Composição e layout

- **Grid base:** 12 colunas desktop, 4 colunas mobile, gutter generoso.
- **Estrutura:** blocos duros, linhas divisórias, cartões com borda visível, pouco raio.
- **Ritmo:** alternar blocos cheios e respiro; uma dobra editorial forte + dobras de compra claras.
- **Quebra de grid:** permitida em hero/campanha (sobreposição de título, tarja, imagem deslocada). Proibida em checkout/formulários/tabelas.
- **Textura:** ruído/granulação sutil só em backgrounds/overlays (leve, sem prejudicar performance/legibilidade).
- **Ícones:** lineares, simples, canto seco (Lucide ou similar), stroke consistente.

## 8. Componentes de marca (linguagem)

| Elemento | Função | Regra |
|---|---|---|
| Tarja/meta | contexto (“DROP 01”, “CURITIBA”, “ARQUIVO”) | mono, pequena, alta legibilidade |
| Selo | destaque tático (novo, esgotado, edição) | contorno ou bloco sólido; oliva só quando necessário |
| Moldura de arte | enquadrar arte do dono | neutra, não roubar cena |
| Linha/grade | estrutura brutalista | 1px/2px, concreto/preto |
| Numeração | arquivo/série | opcional, discreta |
| Bloco manifesto | voz da marca | texto curto, grande, sem parágrafo longo |

## 9. Aplicação em e-commerce

A marca não pode sabotar a conversão. Regras por contexto:

- **Home:** editorial forte no topo (campanha/arte placeholder), mas com CTA de compra visível na primeira dobra.
- **Catálogo:** foto/produto em primeiro plano; filtros simples; preço e tamanho fáceis de escanear.
- **PDP:** compra acima da dobra no desktop/mobile (nome, preço, tamanho, CTA, frete). Manifesto vem depois.
- **Carrinho:** resumo limpo, edição fácil, total evidente, sem distração.
- **Checkout:** o mais neutro do sistema. Sem textura pesada, sem grid quebrado, sem copy conceitual. Confiança > atitude.
- **Admin:** funcional, legível, denso; herda tokens, mas sem linguagem de campanha.

## 10. Acessibilidade (obrigatória)

- Contraste mínimo WCAG AA: texto normal 4.5:1; texto grande/UI 3:1.
- Foco visível em todos os elementos interativos (anel oliva/preto com offset).
- Alvo de toque mínimo 44x44px.
- Não depender só de cor para estado (erro, sucesso, estoque).
- Labels reais em formulários; mensagens de erro específicas.
- Imagens com `alt` útil; placeholders com texto visível e `alt` “Arte do dono — placeholder”.
- Respeitar `prefers-reduced-motion`.
- Texto sobre imagem sempre com overlay/scrim ou área sólida.

## 11. Pode / Não pode

| Pode | Não pode |
|---|---|
| Grid duro, tipografia grande, recorte, colagem, textura sutil | Template genérico de loja/moda |
| P&B dominante, oliva tático | Gradiente tech, glassmorphism, neon |
| Fotos com granulação/contraste e contexto de rua | Foto stock artificial sorridente |
| Microcopy seca e direta | Hype corporativo/vendedor |
| CTA claro, checkout confiável | Checkout “conceitual” ou confuso |
| Placeholders neutros rotulados | Mockup de arte inventada por IA/time |
| Repetição de símbolos/motivos com regra | Poluição visual sem hierarquia |
| Referência OBEY como princípio | Copiar layout/copy/assets da OBEY |

## 12. Checklist de aprovação visual

Antes de aprovar uma tela/componente:
- [ ] Parece DRIL (rua/editorial/cru) e não template genérico?
- [ ] A arte do dono tem espaço de protagonismo?
- [ ] Dá para comprar sem pensar?
- [ ] Funciona em mobile 360px?
- [ ] Contraste/foco/labels ok?
- [ ] O acento oliva está tático (não dominante)?
- [ ] Placeholder está neutro e rotulado?
- [ ] Não copia OBEY nem outra marca?

## 13. Pendências para o dono (não inventar)

- Logo final/assinatura (wordmark/símbolo) e regras de uso.
- Artes de estampas/ilustrações/campanhas.
- Fotos reais de produto/corpo/editorial.
- Definição se “DRIL” terá símbolo gráfico recorrente além da tipografia.
- Tom final de manifesto/copy institucional.
- Paleta secundária eventual por drop (se houver) — manter base P&B+oliva.