import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/store/institutional-page";

export const metadata: Metadata = {
  title: "Termos de uso",
  description: "Termos de uso da DRIL (placeholder a confirmar)."
};

export default function TermosPage() {
  return (
    <InstitutionalPage
      eyebrow="DRIL / Institucional"
      title="Termos de uso"
      intro="Condições gerais provisórias para o MVP da loja DRIL. O documento definitivo deve ser validado antes da publicação comercial."
      sections={[
        {
          title: "Compra e disponibilidade (a confirmar)",
          items: [
            "Produtos, preços e disponibilidade podem mudar sem aviso prévio.",
            "Pedido é confirmado conforme validação de estoque e pagamento.",
            "Imagens de placeholder não representam a arte final do produto."
          ]
        },
        {
          title: "Pagamento e frete (a confirmar)",
          items: [
            "Meios de pagamento e condições dependem da configuração ativa (Mercado Pago/sandbox no MVP).",
            "Frete calculado por CEP e regras/configuração vigentes no momento da compra.",
            "Prazos de entrega são estimativas quando informados: a confirmar."
          ]
        },
        {
          title: "Responsabilidades (a confirmar)",
          items: [
            "Cliente deve informar dados corretos para entrega e contato.",
            "A DRIL se compromete a atender pelos canais oficiais informados: a confirmar.",
            "Casos omissos serão tratados conforme política oficial e legislação aplicável."
          ]
        },
        {
          title: "Propriedade e contato (a confirmar)",
          items: [
            "Marca, identidade visual e conteúdos da DRIL pertencem aos respectivos titulares.",
            "Dados legais da empresa (razão social/CNPJ/endereço): a confirmar.",
            "Canal oficial para dúvidas e reclamações: a confirmar."
          ]
        }
      ]}
      note="Placeholder de termos para MVP. Não é texto jurídico final. Validar com responsável legal/operacional antes de publicar."
    />
  );
}
