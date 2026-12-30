import { describe, expect, it } from "vitest";
import crypto from "node:crypto";
import {
  parseMercadoPagoSignature,
  buildMercadoPagoManifest,
  verifyMercadoPagoSignature,
  decideMercadoPagoWebhookAuth,
  extractDataIdFromRequest
} from "@/modules/integrations/payments/mercadopago-webhook";

function sign(secret: string, dataId: string, requestId: string, ts: string) {
  const manifest = buildMercadoPagoManifest({ dataId, requestId, ts });
  return crypto.createHmac("sha256", secret).update(manifest).digest("hex");
}

describe("mercadopago webhook signature", () => {
  it("parseia header x-signature", () => {
    expect(parseMercadoPagoSignature("ts=1700000000,v1=abc123")).toEqual({ ts: "1700000000", v1: "abc123" });
    expect(parseMercadoPagoSignature("v1=ABCDEF,ts=123")).toEqual({ ts: "123", v1: "ABCDEF" });
    expect(parseMercadoPagoSignature("nope")).toBeNull();
    expect(parseMercadoPagoSignature(null)).toBeNull();
  });

  it("extrai data.id da URL ou payload", () => {
    expect(extractDataIdFromRequest("https://site.test/api/webhooks/mercadopago?data.id=999&type=payment", null)).toBe("999");
    expect(extractDataIdFromRequest("https://site.test/api/webhooks/mercadopago", 12345)).toBe("12345");
    expect(extractDataIdFromRequest("https://site.test/api/webhooks/mercadopago", null)).toBeNull();
  });

  it("valida assinatura válida", () => {
    const secret = "segredo-teste";
    const ts = "1700000000";
    const requestId = "req-123";
    const dataId = "pay_456";
    const v1 = sign(secret, dataId, requestId, ts);
    const res = verifyMercadoPagoSignature({
      secret,
      xSignature: `ts=${ts},v1=${v1}`,
      xRequestId: requestId,
      dataId
    });
    expect(res).toEqual({ ok: true });
  });

  it("rejeita assinatura inválida", () => {
    const res = verifyMercadoPagoSignature({
      secret: "segredo-teste",
      xSignature: "ts=1700000000,v1=deadbeef",
      xRequestId: "req-123",
      dataId: "pay_456"
    });
    expect(res.ok).toBe(false);
    expect(res.reason).toBe("signature_mismatch");
  });

  it("rejeita quando faltam headers/campos", () => {
    expect(verifyMercadoPagoSignature({ secret: "s", xSignature: null, xRequestId: "r", dataId: "1" }).reason).toBe("missing_or_invalid_signature");
    expect(verifyMercadoPagoSignature({ secret: "s", xSignature: "ts=1,v1=aa", xRequestId: null, dataId: "1" }).reason).toBe("missing_request_id");
    expect(verifyMercadoPagoSignature({ secret: "s", xSignature: "ts=1,v1=aa", xRequestId: "r", dataId: null }).reason).toBe("missing_data_id");
  });
});

describe("decideMercadoPagoWebhookAuth", () => {
  const base = {
    webhookSecret: "segredo-teste",
    nodeEnv: "production",
    xRequestId: "req-1",
    dataId: "123"
  };

  it("bloqueia modo MERCADOPAGO real sem segredo configurado", () => {
    const res = decideMercadoPagoWebhookAuth({
      ...base,
      providerName: "MERCADOPAGO",
      webhookSecret: undefined,
      xSignature: "ts=1,v1=aa"
    });
    expect(res).toEqual({ ok: false, status: 503, reason: "webhook_secret_not_configured" });
  });

  it("aceita modo MERCADOPAGO real com assinatura válida", () => {
    const ts = "1700000000";
    const v1 = sign("segredo-teste", "123", "req-1", ts);
    const res = decideMercadoPagoWebhookAuth({
      ...base,
      providerName: "MERCADOPAGO",
      xSignature: `ts=${ts},v1=${v1}`
    });
    expect(res).toEqual({ ok: true, mode: "verified" });
  });

  it("rejeita modo MERCADOPAGO real com assinatura inválida", () => {
    const res = decideMercadoPagoWebhookAuth({
      ...base,
      providerName: "MERCADOPAGO",
      xSignature: "ts=1700000000,v1=badhash"
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.status).toBe(401);
  });

  it("permite modo MOCK sem segredo fora de produção (explícito)", () => {
    const res = decideMercadoPagoWebhookAuth({
      ...base,
      providerName: "MOCK",
      webhookSecret: undefined,
      nodeEnv: "development",
      xSignature: null
    });
    expect(res).toEqual({ ok: true, mode: "mock_no_secret" });
  });

  it("bloqueia modo MOCK sem segredo em produção (safe by default)", () => {
    const res = decideMercadoPagoWebhookAuth({
      ...base,
      providerName: "MOCK",
      webhookSecret: undefined,
      nodeEnv: "production",
      xSignature: null
    });
    expect(res).toEqual({ ok: false, status: 503, reason: "webhook_secret_not_configured" });
  });

  it("se segredo estiver configurado no MOCK, valida assinatura", () => {
    const ts = "1700000000";
    const v1 = sign("segredo-teste", "123", "req-1", ts);
    const res = decideMercadoPagoWebhookAuth({
      ...base,
      providerName: "MOCK",
      xSignature: `ts=${ts},v1=${v1}`
    });
    expect(res).toEqual({ ok: true, mode: "verified" });
  });
});
