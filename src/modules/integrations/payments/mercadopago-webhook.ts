import crypto from "node:crypto";

export type MercadoPagoSignatureParts = { ts: string; v1: string };

export function parseMercadoPagoSignature(header: string | null): MercadoPagoSignatureParts | null {
  if (!header) return null;
  // formato esperado: ts=1700000000,v1=<hex>
  const parts = header.split(",").map((p) => p.trim()).filter(Boolean);
  let ts: string | null = null;
  let v1: string | null = null;
  for (const part of parts) {
    const [k, ...rest] = part.split("=");
    const value = rest.join("=").trim();
    if (!k || !value) continue;
    if (k.trim() === "ts") ts = value;
    if (k.trim() === "v1") v1 = value;
  }
  if (!ts || !v1) return null;
  if (!/^\d+$/.test(ts)) return null;
  if (!/^[a-fA-F0-9]+$/.test(v1)) return null;
  return { ts, v1 };
}

export function extractDataIdFromRequest(url: string, payloadDataId?: string | number | null): string | null {
  try {
    const parsed = new URL(url);
    const q = parsed.searchParams.get("data.id") || parsed.searchParams.get("id");
    if (q && String(q).trim()) return String(q).trim();
  } catch {
    // URL inválida: ignora query
  }
  if (payloadDataId !== undefined && payloadDataId !== null && String(payloadDataId).trim()) {
    return String(payloadDataId).trim();
  }
  return null;
}

export function buildMercadoPagoManifest(params: {
  dataId: string;
  requestId: string;
  ts: string;
}): string {
  // Template oficial MP: id:[data.id];request-id:[x-request-id];ts:[ts];
  return `id:${params.dataId};request-id:${params.requestId};ts:${params.ts};`;
}

export function verifyMercadoPagoSignature(params: {
  secret: string;
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
}): { ok: boolean; reason?: string } {
  const { secret, xSignature, xRequestId, dataId } = params;
  if (!secret) return { ok: false, reason: "missing_secret" };

  const sig = parseMercadoPagoSignature(xSignature);
  if (!sig) return { ok: false, reason: "missing_or_invalid_signature" };
  if (!xRequestId || !xRequestId.trim()) return { ok: false, reason: "missing_request_id" };
  if (!dataId || !String(dataId).trim()) return { ok: false, reason: "missing_data_id" };

  const manifest = buildMercadoPagoManifest({ dataId: String(dataId), requestId: xRequestId, ts: sig.ts });
  const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex");

  const expectedBuf = Buffer.from(expected, "hex");
  const receivedBuf = Buffer.from(sig.v1, "hex");
  if (expectedBuf.length !== receivedBuf.length) return { ok: false, reason: "signature_mismatch" };

  const ok = crypto.timingSafeEqual(expectedBuf, receivedBuf);
  return ok ? { ok: true } : { ok: false, reason: "signature_mismatch" };
}

export type WebhookAuthDecision =
  | { ok: true; mode: "verified" | "mock_no_secret" }
  | { ok: false; status: number; reason: string };

export function decideMercadoPagoWebhookAuth(params: {
  providerName: "MERCADOPAGO" | "MOCK";
  webhookSecret: string | undefined;
  nodeEnv: string;
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
}): WebhookAuthDecision {
  const secret = params.webhookSecret?.trim() || undefined;

  // Modo real Mercado Pago: exige segredo configurado (não aceitar webhook sem autenticação).
  if (params.providerName === "MERCADOPAGO") {
    if (!secret) {
      return { ok: false, status: 503, reason: "webhook_secret_not_configured" };
    }
    const v = verifyMercadoPagoSignature({
      secret,
      xSignature: params.xSignature,
      xRequestId: params.xRequestId,
      dataId: params.dataId
    });
    if (!v.ok) return { ok: false, status: 401, reason: v.reason || "invalid_signature" };
    return { ok: true, mode: "verified" };
  }

  // Modo MOCK: permite explicitamente sem segredo (ambiente local/teste). Se segredo estiver configurado, valida.
  if (secret) {
    const v = verifyMercadoPagoSignature({
      secret,
      xSignature: params.xSignature,
      xRequestId: params.xRequestId,
      dataId: params.dataId
    });
    if (!v.ok) return { ok: false, status: 401, reason: v.reason || "invalid_signature" };
    return { ok: true, mode: "verified" };
  }

  // Sem segredo em mock: bloqueia por padrão em produção real para evitar endpoint público sem autenticação.
  if (params.nodeEnv === "production") {
    return { ok: false, status: 503, reason: "webhook_secret_not_configured" };
  }

  return { ok: true, mode: "mock_no_secret" };
}
