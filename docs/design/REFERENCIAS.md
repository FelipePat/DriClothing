# Referências visuais — DRIL Clothing

> Uso: repertório para traduzir princípios de marca/UI. **Não copiar** layout, copy, fotos, tipografia proprietária, ícones, código ou assets.

## 1. Referência declarada (dono)

### OBEY Clothing BR — `https://obeyclothing.com.br/`
**Por que é referência:** equilíbrio entre atitude de marca streetwear e operação real de e-commerce.

| O que observar | O que extrair (princípio DRIL) | O que NÃO copiar |
|---|---|---|
| Home com campanha/coleção + entrada para compra | Primeira dobra pode ter atitude editorial, mas precisa de CTA de compra claro | Composição exata, banners, proporções, copies |
| Navegação por categorias/coleções | Taxonomia simples e previsível (Camisetas, Coleções, Manifesto/Info) | Estrutura de menu e nomes |
| PDP com fotos, preço, tamanho, compra | PDP prioriza decisão: variante, preço, CTA, frete/confiança acima da dobra | Layout de PDP, galeria, botões |
| Confiança de loja (pagamento, frete, institucional) | Rodapé/checkout devem mostrar informações operacionais objetivas | Selos, textos legais, disposição |
| Campanha + produto coexistindo | Editorial serve ao produto; produto não desaparece atrás da campanha | Linguagem visual de campanha da OBEY |

## 2. Referências internas (repos DRIL)

| Fonte | O que aproveitar | Cuidado |
|---|---|---|
| `site-use-dril` | Manifesto “repetir símbolos / ocupar espaço”, brutalismo cru, cinza urbano, anti-polimento, linguagem direta | Não levar limitação técnica do site estático; precisa virar e-commerce operável |
| `dril-loja` / `drilclothing` | Padrões de vitrine (card/grid/size selector), lógica de carrinho com limite por peça, preço em centavos | Não reaproveitar scaffold/acoplamento, checkout simulado, produto hardcoded |

## 3. Repertório de rua/editorial (princípios)

### Cartaz / lambe-lambe / sticker
- **Extrair:** hierarquia gigante, mensagem curta, repetição, sensação de arquivo/colar na rua.
- **Aplicar:** hero, blocos de manifesto, selos, numeração de drop.
- **Evitar:** poluição que compete com produto; textura suja atrás de formulário.

### Pixo/tag/muro/sinalização urbana
- **Extrair:** energia, improviso controlado, marcação de território.
- **Aplicar:** detalhes gráficos, linhas, tarjas, acentos.
- **Evitar:** ilegibilidade, apropriação literal de pichações reais de terceiros.

### Zine/fotocópia/flyer de show
- **Extrair:** contraste P&B, recorte, grid torto pontual, estética de impressão.
- **Aplicar:** editoriais de coleção, lookbook, páginas de manifesto.
- **Evitar:** ruído excessivo em PDP/checkout.

### Skate/underground
- **Extrair:** honestidade material, foto crua, anti-corporativo.
- **Aplicar:** fotografia, tom de voz, direção de cena.
- **Evitar:** clichê forçado (“radical”) ou linguagem adolescente.

## 4. Tradução em decisões DRIL

| Referência | Decisão DRIL |
|---|---|
| OBEY (confiança) | Checkout neutro, preço/CTA claros, frete/pagamento visíveis |
| OBEY (editorial) | Home com campanha forte, mas grid de produtos logo abaixo |
| site-use-dril (brutalismo) | Bordas duras, P&B, tipografia utilitária, manifesto seco |
| Cartaz/zine | Display grande, tarjas, meta mono, composição em blocos |
| Rua/arquivo | Placeholders como moldura de arte do dono; numeração/etiquetas |

## 5. Regras de uso de referências

- Referência = direção de **princípios** (tom, hierarquia, ritmo, confiança).
- Nunca reproduzir tela de outra marca.
- Nunca usar imagem/arte de referência no produto final sem licença.
- Toda imagem de produto/campanha deve ser: (a) do dono, (b) licenciada, ou (c) placeholder neutro `ARTE DO DONO — PLACEHOLDER`.
- Em dúvida sobre licença: **não usar**.

## 6. Referências para o Dev/Designer buscar (quando necessário)

Buscar apenas com licença compatível:
- Tipos: Anton/Oswald + IBM Plex Sans/Mono (OFL/Google Fonts).
- Ícones: Lucide (licença permissiva).
- Texturas: gerar próprias (ruído simples) ou usar pacotes com licença comercial clara.