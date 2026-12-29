import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/store/institutional-page";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Política de privacidade da DRIL (placeholder a confirmar)."
};

export default function PrivacidadePage() {
  return (
    <InstitutionalPage
      eyebrow="DRIL / Institucional"
      title="Privacidade"
      intro="Resumo provisório sobre tratamento de dados no MVP. O texto final deve ser revisado e aprovado antes do lançamento público."
      sections={[
        {
          title: "Dados coletados (a confirmar)",
          items: [
            "Dados de contato e entrega informados no checkout (nome, e-mail, telefone, endereço, CEP).",
            "Dados do pedido e histórico de pagamento/entrega necessários para operação.",
            "Dados técnicos básicos de navegação/logs para segurança e funcionamento: a confirmar."
          ]
        },
        {
          title: "Uso dos dados (a confirmar)",
          items: [
            "Processar pedidos, pagamentos, envios e atendimento.",
            "Prevenir fraude e garantir segurança da operação.",
            "Cumprir obrigações legais/regulatórias aplicáveis: a confirmar."
          ]
        },
        {
          title: "Compartilhamento (a confirmar)",
          items: [
            "Provedores de pagamento (ex.: Mercado Pago) e frete/logística quando necessário.",
            "Infraestrutura/hosting e ferramentas operacionais estritamente necessárias.",
            "Não vender dados pessoais. Compartilhamentos adicionais: a confirmar."
          ]
        },
        {
          title: "Direitos do titular (a confirmar)",
          items: [
            "Canal para solicitações (acesso, correção, exclusão quando aplicável): a confirmar.",
            "Identidade do controlador/encarregado (DPO) e contato oficial: a confirmar.",
            "Política final deve atender à LGPD e orientação jurídica."
          ]
        }
      ]}
      note="Placeholder de privacidade para MVP. Não constitui assessoria jurídica. Confirmar controlador, base legal, retenção, cookies e canal LGPD antes de publicar."
    />
  );
}
