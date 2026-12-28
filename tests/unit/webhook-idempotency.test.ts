import { describe, expect, it } from "vitest";
import { decideWebhookProcessing, buildWebhookEventKey } from "@/modules/integrations/payments/webhook-idempotency";
import { MockPaymentProvider } from "@/modules/integrations/payments/mercadopago";

describe("webhook idempotency", () => {
  it("processa quando não existe evento", () => {
    expect(decideWebhookProcessing(null)).toEqual({ action: "process" });
  });

  it("não reprocessa evento já processado", () => {
    expect(decideWebhookProcessing("PROCESSED")).toEqual({ action: "skip", reason: "already_processed" });
  });

  it("não duplica evento em processamento", () => {
    expect(decideWebhookProcessing("RECEIVED")).toEqual({ action: "skip", reason: "already_received_inflight" });
  });

  it("permite reprocessar FAILED/IGNORED", () => {
    expect(decideWebhookProcessing("FAILED")).toEqual({ action: "process" });
    expect(decideWebhookProcessing("IGNORED")).toEqual({ action: "process" });
  });

  it("monta chave de idempotência", () => {
    expect(buildWebhookEventKey("MERCADOPAGO", "evt_123")).toBe("MERCADOPAGO:evt_123");
  });
});

describe("MockPaymentProvider", () => {
  it("cria pagamento pendente e retorna checkoutUrl", async () => {
    const provider = new MockPaymentProvider();
    const res = await provider.createPayment({
      orderId: "order1",
      orderNumber: "DRIL-20260328-ABC123",
      amountCents: 25990,
      description: "Pedido teste",
      payer: { name: "Teste", email: "t@t.com" },
      method: "PIX",
      notificationUrl: "http://localhost/api/webhooks/mercadopago",
      backUrl: "http://localhost/pedido/DRIL-20260328-ABC123/retorno"
    });
    expect(res.provider).toBe("MOCK");
    expect(res.status).toBe("PENDING");
    expect(res.providerPaymentId).toContain("mock_");
    expect(res.checkoutUrl).toContain("retorno");
  });

  it("consulta status pendente por padrão", async () => {
    const provider = new MockPaymentProvider();
    const status = await provider.getPaymentStatus("mock_x");
    expect(status.status).toBe("PENDING");
  });
});
