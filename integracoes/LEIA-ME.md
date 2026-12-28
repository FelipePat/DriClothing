# Integrações

Uma especificação `<plataforma>.md` por integração (criada pela skill `market-integracoes`): autenticação, onde ficam os segredos (`.env`), mapeamento de campos, endpoints oficiais com link da documentação, webhooks, limites de taxa, tratamento de erro/retentativa e estratégia de teste (sandbox ou mocks).

Se houver código, coloque nesta pasta com testes que usam servidor mock — sem chamar APIs reais de produção. Tokens e credenciais nunca vão para o Git, logs ou arquivos de saída.

Nada de endpoints, campos ou limites inventados: o que não estiver na documentação oficial fica `a confirmar`.
