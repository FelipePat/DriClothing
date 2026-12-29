import type { Metadata } from "next";
import { InstitutionalPage } from "@/components/store/institutional-page";

export const metadata: Metadata = {
  title: "Contato",
  description: "Canais de contato da DRIL (placeholder a confirmar)."
};

export default function ContatoPage() {
  return (
    <InstitutionalPage
      eyebrow="DRIL / Institucional"
      title="Contato"
      intro="Canal institucional provisório. Substituir pelos contatos oficiais da operação antes do lançamento."
      sections={[
        {
          title: "Canais (a confirmar)",
          items: [
            "E-mail de atendimento: a confirmar.",
            "WhatsApp/telefone: a confirmar.",
            "Instagram/redes oficiais: a confirmar."
          ]
        },
        {
          title: "Horário e SLA (a confirmar)",
          items: [
            "Horário de atendimento: a confirmar.",
            "Prazo de resposta: a confirmar.",
            "Atendimento em dias úteis/feriados: a confirmar."
          ]
        },
        {
          title: "Dados legais (a confirmar)",
          items: [
            "Razão social / nome fantasia: DRIL Clothing (confirmar).",
            "CNPJ/CPF responsável: a confirmar.",
            "Endereço comercial: Centro Cívico / Curitiba-PR (confirmar)."
          ]
        },
        {
          title: "Assuntos comuns",
          items: [
            "Dúvidas sobre produto, tamanho e disponibilidade.",
            "Acompanhamento de pedido e entrega.",
            "Trocas, devoluções e solicitações relacionadas à privacidade/LGPD (canal oficial a confirmar)."
          ]
        }
      ]}
      note="Não publicar contatos fictícios. Preencher apenas canais reais antes do go-live."
    />
  );
}
