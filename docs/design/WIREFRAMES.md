# Wireframes (Estrutura) — DRIL Clothing MVP

> Status: Fase 2 — wireframe estrutural (baixa fidelidade, orientado a implementação).  
> Objetivo: definir hierarquia, blocos, CTA, estados e comportamento mobile. Não é layout final visual.

## 0. Mapa de fluxo (MVP)

```text
Home -> Catálogo/Coleção -> PDP -> Carrinho -> Checkout -> Confirmação
  \-> Manifesto/Info
  \-> Busca
Conta (futuro/login leve) -> Pedido
Admin -> Login -> Dashboard -> Produtos -> Pedidos
```

**Princípio de conversão:** usuário encontra produto em <= 2 cliques; compra sem criar conta (guest checkout no MVP, salvo decisão técnica contrária).

## 1. Global (todas as páginas loja)

### Header
- **Desktop:** logo esquerda | nav (Coleção, Camisetas, Manifesto, Info) | busca, conta, carrinho.
- **Mobile:** logo + ícones (busca/carrinho) + menu hambúrguer.
- **CTA implícito:** carrinho sempre visível.
- **Estados:** carrinho com contador; menu aberto; busca expandida.

### Footer
- Links: Sobre/Manifesto, Trocas, Frete, Contato, Política/Privacidade.
- Base operacional: Curitiba e região (motoboy) + Correios/Sedex.
- Pagamentos aceitos (ícones neutros, só quando confirmados).
- Social: Instagram/WhatsApp.

### Componentes globais
- Ticker/tarja opcional (manifesto curto). Desligável.
- Toasts de feedback.
- Cookie/LGPD banner simples.

## 2. Home

### Objetivo
Apresentar atitude da marca e levar para produto/coleção rapidamente.

### Estrutura (ordem)
1. **Hero campanha (dobra 1)**
   - Fundo: imagem/`ARTE DO DONO — PLACEHOLDER` (16:9 desktop / 4:5 mobile).
   - H1: frase curta da coleção.
   - Sub: 1 linha.
   - CTA primário: `Ver coleção`.
   - CTA secundário: `Comprar agora` (produto destaque).
2. **Grade de produtos destaque (4-8 itens)**
   - Título: “Arquivo atual” / “Coleção”.
   - Cards de produto.
   - CTA: `Ver tudo`.
3. **Bloco manifesto/editorial**
   - Texto grande curto + imagem detalhe placeholder.
   - Link: `Ler manifesto`.
4. **Bloco categoria/uso**
   - 2-3 blocos: Camisetas / Acessórios / Drops.
5. **Prova/confiança**
   - Frete (Correios/Sedex + motoboy Curitiba), troca, pagamento seguro (MP).
6. **Newsletter/Instagram (opcional MVP)**
   - Captura e-mail simples ou bloco Instagram.

### Hierarquia
H1 único (hero) > cards de produto > manifesto > confiança.

### Mobile
- Hero ocupa primeira dobra com CTA visível sem scroll excessivo.
- Grade 2 colunas (ou 1 com imagem grande, escolher na UI; padrão 2).
- Manifesto vira bloco empilhado.

### Estados
- Sem produtos: mostrar coleção placeholder + CTA de contato/Instagram.
- Erro de carregamento: mensagem + retry.

## 3. Catálogo / Coleção

### Objetivo
Permitir encontrar e comparar produtos com atrito mínimo.

### Estrutura
1. **Header da página**
   - H1: “Camisetas” / “Coleção”.
   - Contagem de produtos.
   - Ordenar (Mais recentes, Menor preço, Maior preço).
2. **Filtros**
   - Desktop: lateral ou barra superior.
   - Mobile: botão `Filtrar` abre drawer.
   - Filtros MVP: tamanho, faixa de preço, disponibilidade.
3. **Grid de produtos**
   - Card: imagem, nome, preço, selo.
4. **Paginação / carregar mais**
   - MVP: paginação simples ou “Carregar mais”.

### CTA
Primário por card: abrir PDP. Secundário: quick view (pós-MVP, opcional).

### Estados
- Vazio: “Nenhum produto encontrado” + limpar filtros.
- Loading: skeleton cards.
- Esgotado: badge visível no card.

### Mobile
- Filtro em drawer com botão aplicar/limpar.
- Grid 2 colunas; nome/preço legíveis.

## 4. PDP (Página de Produto)

### Objetivo
Converter: escolher variante e comprar com confiança.

### Estrutura
1. **Breadcrumb** (Home / Coleção / Produto)
2. **Bloco principal (acima da dobra)**
   - Esquerda: galeria (imagem principal + thumbs).
   - Direita: nome (H1), preço, descrição curta, seletor de tamanho, guia de medidas, CTA `Adicionar ao carrinho`, info de frete/CEP.
3. **Detalhes**
   - Descrição completa, composição/cuidados, medidas/modelagem.
4. **Bloco de confiança**
   - Troca/devolução, prazo de envio, pagamento Mercado Pago.
5. **Produtos relacionados**
   - 4 cards.

### CTA e microcopy
- Primário: `Adicionar ao carrinho`.
- Secundário: `Calcular frete`.
- Aviso: “Poucas unidades” / “Esgotado”.

### Estados
- Variante não selecionada: CTA desabilitado + “Selecione um tamanho”.
- Sem estoque: CTA “Esgotado”, opção avisar por e-mail (pós-MVP).
- Sucesso ao adicionar: drawer do carrinho abre + toast.
- Erro frete: mensagem específica.

### Mobile
- Galeria em carrossel; bloco de compra logo abaixo.
- CTA fixo inferior opcional (`Comprar`) quando rolar (cuidado para não cobrir conteúdo).
- Tabela de medidas em modal/accordion.

## 5. Carrinho

### Objetivo
Revisar itens e avançar para checkout sem fricção.

### Estrutura
1. **H1 Carrinho**
2. **Lista de itens**
   - thumb, nome, variante, preço, quantidade, remover.
3. **Resumo**
   - subtotal, estimativa frete, total estimado.
   - Campo CEP + calcular.
4. **CTAs**
   - Primário: `Finalizar compra`.
   - Secundário: `Continuar comprando`.

### Estados
- Vazio: ícone/bloco simples + “Seu carrinho está vazio” + CTA catálogo.
- Item sem estoque atualizado: alerta e bloqueio de checkout.
- Loading de frete: indicador no resumo.

### Mobile
- Lista empilhada; resumo abaixo; CTA final fixo opcional.

## 6. Checkout

### Objetivo
Coletar dados e fechar pedido com máxima confiança.

### Estrutura (etapas ou página única organizada)
1. **Contato**
   - e-mail, telefone.
2. **Entrega**
   - CEP, endereço, número, complemento, bairro, cidade, UF.
   - Opções de frete: Correios/Sedex/Motoboy Curitiba e região (conforme CEP).
3. **Pagamento**
   - Mercado Pago (Pix/cartão/boleto conforme configuração real). Mostrar meios disponíveis de forma honesta.
4. **Revisão + finalizar**
   - itens, valores, endereço, frete.
   - CTA: `Pagar agora` / `Gerar Pix`.

### Layout
- Desktop: formulário à esquerda, resumo do pedido sticky à direita.
- Mobile: resumo colapsável no topo + formulário em blocos.

### Confiança
- Selos técnicos (ambiente seguro), política de troca, contato.
- Sem banners promocionais.

### Estados
- Validação inline por campo.
- CEP inválido / sem cobertura motoboy.
- Pagamento recusado/pendente.
- Loading no submit (evitar duplo clique).

## 7. Confirmação de pedido

### Objetivo
Confirmar compra e orientar próximos passos.

### Estrutura
1. **Status**
   - “Pedido recebido” / “Pagamento confirmado” / “Aguardando pagamento”.
2. **Número do pedido**
3. **Resumo** (itens, total, entrega)
4. **Próximos passos**
   - e-mail de confirmação, prazo, rastreio quando houver.
5. **CTA**
   - `Voltar para a loja` / `Acompanhar pedido` (se conta existir).

### Estados
- Pix pendente: QR/copia-e-cola + instrução.
- Falha: link para tentar novamente.

## 8. Conta (pós-MVP leve / estrutura preparada)

### MVP mínimo
- Guest checkout prioritário.
- Página simples de consulta de pedido por e-mail+codigo (opcional) ou apenas link no e-mail.

### Pós-MVP
- Login/cadastro/recuperação.
- Histórico de pedidos, endereços.

## 9. Admin básico (MVP)

### Objetivo
Operar catálogo e pedidos com segurança.

### 9.1 Login admin
- E-mail/senha. Erro genérico em falha.

### 9.2 Dashboard
- Cards: pedidos do dia, pendentes, estoque baixo.
- Lista últimos pedidos.

### 9.3 Produtos
- Tabela: foto, nome, status, estoque total, preço.
- Ações: novo, editar, ativar/desativar.
- Form produto: nome, slug, descrição, categoria, imagens (upload/placeholder), variantes (tamanho/SKU/preço/estoque), status.

### 9.4 Pedidos
- Tabela: nº, data, cliente, total, pagamento, envio.
- Detalhe: itens, endereço, status, timeline básica.

### Estados admin
- Vazio, loading, erro, permissão negada.
- Confirmação antes de ação destrutiva.

## 10. Conteúdo/asset placeholders (referência)

- `public/placeholders/produto-frente-45.webp` — `ARTE DO DONO — PLACEHOLDER`
- `public/placeholders/produto-verso-45.webp`
- `public/placeholders/campanha-16x9.webp`
- `public/placeholders/lookbook-45.webp`

## 11. Critérios de aceite de UX (para QA/Dev)

- CTA de compra visível na home e PDP sem rolagem excessiva.
- Usuário consegue comprar em fluxo linear sem login.
- Preço, tamanho, frete e total sempre visíveis no contexto certo.
- Estados vazios/erro/loading definidos para telas principais.
- Mobile 360px sem overflow horizontal.
- Checkout sem elementos editoriais distrativos.