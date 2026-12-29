import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/store/institutional-page";

export const metadata: Metadata = {
  title: "Trocas e devoluções",
  description: "Política de trocas e devoluções da DRIL (placeholder a confirmar)."
};

export default function TrocasPage() {
  return (
    <InstitutionalPage
      eyebrow="DRIL / Institucional"
      title="Trocas e devoluções"
      intro="Resumo provisório para orientar o MVP. As regras finais devem ser confirmadas pelo dono da operação antes da publicação."
      sections={[
        {
          title: "Condições gerais (a confirmar)",
          items: [
            "Prazo para solicitar troca/devolução: a confirmar.",
            "Produto deve estar sem uso, com etiqueta e embalagem original: a confirmar.",
            "Itens personalizados/alegados como finais de arte podem ter restrições: a confirmar."
          ]
        },
        {
          title: "Como solicitar (a confirmar)",
          items: [
            "Canal oficial de atendimento: a confirmar (e-mail/WhatsApp).",
            "Informar número do pedido, motivo e evidências (fotos) quando aplicável.",
            "A DRIL responderá com instruções de coleta/envio: a confirmar."
          ]
        },
        {
          title: "Custos e prazos (a confirmar)",
          items: [
            "Responsabilidade por frete de troca/devolução: a confirmar conforme caso (defeito/arrepedimento).",
            "Prazo de análise após recebimento: a confirmar.",
            "Prazo de estorno/reembolso conforme meio de pagamento: a confirmar."
          ]
        },
        {
          title: "Exceções (a confirmar)",
          items: [
            "Casos de defeito, item incorreto ou avaria no transporte: a confirmar procedimento.",
            "Produtos em promoção/campanhas específicas: a confirmar regras.",
            "Situações não previstas serão avaliadas pelo atendimento oficial."
          ]
        }
      ]}
    />
  );
}
