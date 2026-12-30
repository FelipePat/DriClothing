import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider, getPaymentProviderName } from "@/modules/integrations/payments/mercadopago";
import { getClientIpFromHeaders, rateLimit } from "@/lib/rate-limit";
import { decideMercadoPagoWebhookAuth, extractDataIdFromRequest } from "@/modules/integrations/payments/mercadopago-webhook";
import { processMercadoPagoWebhookEvent } from "@/modules/integrations/payments/mercadopago-webhook-handler";

export const dynamic = "force-dynamic";

type MPWebhookPayload = {
  id?: number | string;
  type?: string;
  action?: string;
  data?: { id?: string | number };
  topic?: string;
  resource?: string;
};

function extractEventId(payload: MPWebhookPayload): string | null {
  if (payload.id !== undefined && payload.id !== null) return String(payload.id);
  if (payload.data?.id !== undefined && payload.data?.id !== null && payload.type) {
    return `${payload.type}:${payload.data.id}`;
  }
  return null;
}

function extractPaymentId(payload: MPWebhookPayload): string | null {
  // Notificação de pagamento: type=payment, data.id = payment id
  if (payload.type === "payment" && payload.data?.id != null) return String(payload.data.id);
  if (payload.topic === "payment" && payload.resource) {
    const m = String(payload.resource).match(/\/(\d+)$/);
    if (m) return m[1];
  }
  // Algumas integrações enviam topic=merchant_order; não tratamos aqui.
  return null;
}

export async function POST(req: Request) {
  // Rate limit best-effort (serverless: por processo). Protege contra abuso/retry storm.
  const ip = getClientIpFromHeaders(req.headers);
  const rl = rateLimit(`webhook:mp:${ip}`, 120, 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const contentType = req.headers.get("content-type") || "";
  if (contentType && !contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json({ ok: false, error: "unsupported_content_type" }, { status: 415 });
  }

  let payload: MPWebhookPayload;
  try {
    const raw = await req.text();
    if (raw.length > 256 * 1024) {
      return NextResponse.json({ ok: false, error: "payload_too_large" }, { status: 413 });
    }
    payload = JSON.parse(raw) as MPWebhookPayload;
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // Autenticidade: valida assinatura quando segredo configurado; em modo MERCADOPAGO real exige segredo.
  const providerName = getPaymentProviderName();
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  const dataId = extractDataIdFromRequest(req.url, payload.data?.id ?? null);
  const auth = decideMercadoPagoWebhookAuth({
    providerName,
    webhookSecret,
    nodeEnv: process.env.NODE_ENV || "development",
    xSignature: req.headers.get("x-signature"),
    xRequestId: req.headers.get("x-request-id"),
    dataId
  });
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.reason }, { status: auth.status });
  }

  const eventId = extractEventId(payload);
  const eventType = payload.type || payload.topic || payload.action || "unknown";
  if (!eventId) {
    return NextResponse.json({ ok: false, error: "missing_event_id" }, { status: 400 });
  }

  try {
    const paymentId = extractPaymentId(payload);
    const provider = getPaymentProvider();
    const result = await processMercadoPagoWebhookEvent({
      deps: { prisma, provider },
      eventId,
      eventType,
      paymentId,
      payload
    });
    return NextResponse.json(result.body, { status: result.httpStatus });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "error";
    await prisma.webhookEvent
      .updateMany({
        where: { provider: "MERCADOPAGO", eventId },
        data: { status: "FAILED", error: message }
      })
      .catch(() => null);
    // 500 para permitir retry de falhas transitórias.
    return NextResponse.json({ ok: false, error: "processing_error" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, webhook: "mercadopago" });
}
