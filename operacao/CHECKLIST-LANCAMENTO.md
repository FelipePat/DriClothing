# Checklist de lançamento — DRIL Clothing

> Marque apenas o que foi confirmado pelo usuário ou verificado de fato. O que faltar permanece desmarcado com o responsável indicado.
> Status: **MVP técnico em preparação de QA** (não publicado).

## 1) Produto / catálogo
- [ ] Catálogo inicial confirmado (produtos, preços, tamanhos, medidas, descrições) (responsável: dono)
- [ ] Artes/fotos finais substituíram placeholders `ARTE DO DONO — PLACEHOLDER` (responsável: dono/designer)
- [ ] SKUs, estoque inicial e política de indisponível revisados (responsável: dono/operação)
- [ ] Guia de medidas real validado (responsável: dono)

## 2) Dados legais / operação
- [ ] Razão social/nome exibido, CNPJ/CPF, endereço e contato oficial confirmados (responsável: dono)
- [ ] Política de trocas/devoluções final revisada (responsável: dono/jurídico)
- [ ] Política de privacidade/LGPD final revisada (responsável: dono/jurídico)
- [ ] Termos de uso finais revisados (responsável: dono/jurídico)
- [ ] Canais de atendimento (WhatsApp/e-mail/instagram) publicados (responsável: dono)

## 3) Frete
- [ ] CEPs/faixas de motoboy Curitiba/RM confirmadas (cobertura real) (responsável: dono/operação)
- [ ] Valores e prazos motoboy confirmados (Z1/Z2/Z3 provisórios no MVP) (responsável: dono/operação)
- [ ] Estratégia Correios/Sedex definida (Melhor Envio com token ou regra manual) (responsável: dono/dev)
- [ ] Regras de frete testadas com CEPs reais (Curitiba, RM, fora da área) (responsável: QA/dev)

## 4) Pagamento (Mercado Pago)
- [ ] Conta Mercado Pago e credenciais sandbox configuradas (responsável: dono)
- [ ] `MERCADOPAGO_ACCESS_TOKEN` (sandbox) configurado no ambiente (responsável: dev)
- [ ] Webhook MP configurado apontando para `/api/webhooks/mercadopago` (responsável: dev)
- [ ] Teste de pagamento aprovado/pendente/falho em sandbox executado (responsável: QA)
- [ ] Teste de idempotência de webhook (evento repetido) executado (responsável: QA/dev)
- [ ] Credenciais de produção separadas e protegidas (responsável: dono/dev)

## 5) Infra / ambiente
- [ ] Banco Postgres gerenciado provisionado (responsável: dev)
- [ ] `DATABASE_URL` configurada no ambiente de deploy (responsável: dev)
- [ ] `npm run db:migrate` executado no ambiente (responsável: dev)
- [ ] `npm run db:seed` executado apenas quando apropriado (dev/staging) (responsável: dev)
- [ ] `AUTH_SECRET` forte configurado (responsável: dev)
- [ ] `APP_URL`/`NEXTAUTH_URL` corretos para o domínio (responsável: dev)
- [ ] Storage S3-compatible configurado para imagens reais (responsável: dev)
- [ ] Domínio/SSL configurados (responsável: dono/dev)

## 6) Segurança / qualidade
- [ ] `npm run lint` passou (responsável: dev)
- [ ] `npm run typecheck` passou (responsável: dev)
- [ ] `npm test` passou (responsável: dev)
- [ ] `npm run build` passou (responsável: dev)
- [ ] QA independente executado e laudo emitido em `docs/qa/` (responsável: QA)
- [ ] Sem segredos no git (`.env` não versionado, `.env.example` ok) (responsável: dev/QA)
- [ ] Next.js atualizado para patch seguro antes de exposição pública (responsável: dev)
- [ ] Rate limit/monitoramento revisados para produção (limitação in-memory documentada) (responsável: dev)

## 7) Teste ponta a ponta (go/no-go)
- [ ] Compra ponta a ponta: catálogo → PDP → carrinho → checkout → pagamento (sandbox) → confirmação (responsável: QA)
- [ ] Pedido aparece no admin com itens/endereço/pagamento corretos (responsável: QA)
- [ ] Atualização de status no admin funciona e respeita transições (responsável: QA)
- [ ] Estoque decrementa e não permite oversell (responsável: QA/dev)
- [ ] Fluxo mobile (320px+) verificado (responsável: QA)

## 8) Pós-lançamento
- [ ] Analytics/UTMs configurados (responsável: dono/marketing)
- [ ] Rotina de backup/restore de banco validada (responsável: dev)
- [ ] Monitoramento de erros/logs configurado (responsável: dev)
- [ ] Plano de rollback/documentação de incidente (responsável: dev)

## Produtos regulados
- _Listar produtos sujeitos a regulação (ANVISA, INMETRO etc.) e as exigências a verificar antes de anunciar._
