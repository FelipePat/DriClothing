import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/modules/integrations/payments/mercadopago";
import { getClientIpFromHeaders, rateLimit } from "@/lib/rate-limit";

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

  const eventId = extractEventId(payload);
  const eventType = payload.type || payload.topic || payload.action || "unknown";
  if (!eventId) {
    return NextResponse.json({ ok: false, error: "missing_event_id" }, { status: 400 });
  }

  try {
    // Idempotência: cria evento; se já existe, não reprocessa.
    const existing = await prisma.webhookEvent.findUnique({
      where: { provider_eventId: { provider: "MERCADOPAGO", eventId } }
    });
    if (existing?.status === "PROCESSED") {
      return NextResponse.json({ ok: true, idempotent: true });
    }

    await prisma.webhookEvent.upsert({
      where: { provider_eventId: { provider: "MERCADOPAGO", eventId } },
      create: {
        provider: "MERCADOPAGO",
        eventId,
        eventType,
        status: "RECEIVED",
        payloadJson: payload as any
      },
      update: {
        eventType,
        payloadJson: payload as any
      }
    });

    const paymentId = extractPaymentId(payload);
    if (!paymentId) {
      await prisma.webhookEvent.update({
        where: { provider_eventId: { provider: "MERCADOPAGO", eventId } },
        data: { status: "IGNORED", processedAt: new Date(), error: "no_payment_id" }
      });
      return NextResponse.json({ ok: true, ignored: true });
    }

    // Consulta status real no provider (fonte de verdade)
    const provider = getPaymentProvider();
    const statusResult = await provider.getPaymentStatus(paymentId);

    // Encontra transação/pedido pelo providerPaymentId (pode ser o preference id ou o payment id)
    // Também tentamos por referência no pedido.
    const tx = await prisma.paymentTransaction.findFirst({
      where: {
        OR: [
          { providerPaymentId: paymentId },
          { order: { paymentReference: paymentId } }
        ]
      },
      include: { order: true }
    });

    // Fallback: Mercado Pago manda payment id; nossa transação guarda preference id.
    // Tentamos casar por external_reference/preference_id retornados pela consulta.
    let transaction = tx;
    if (!transaction && (statusResult.externalReference || statusResult.preferenceId)) {
      transaction = await prisma.paymentTransaction.findFirst({
        where: {
          OR: [
            ...(statusResult.externalReference ? [{ orderId: statusResult.externalReference }] : []),
            ...(statusResult.preferenceId ? [{ providerPaymentId: statusResult.preferenceId }] : []),
            ...(statusResult.preferenceId ? [{ order: { paymentReference: statusResult.preferenceId } }] : [])
          ]
        },
        include: { order: true }
      });
    }
    if (!transaction) {
      await prisma.webhookEvent.update({
        where: { provider_eventId: { provider: "MERCADOPAGO", eventId } },
        data: { status: "IGNORED", processedAt: new Date(), error: "transaction_not_found" }
      });
      return NextResponse.json({ ok: true, ignored: true, reason: "transaction_not_found" });
    }

    await prisma.$transaction(async (db) => {
      // Recarrega para evitar corrida
      const fresh = await db.paymentTransaction.findUnique({ where: { id: transaction!.id }, include: { order: true } });
      if (!fresh) return;

      const nextPaymentStatus = statusResult.status;
      const nextOrderPaymentStatus = nextPaymentStatus; // mesmo enum
      const nextOrderStatus =
        nextPaymentStatus === "PAID"
          ? "PAID"
          : nextPaymentStatus === "FAILED" || nextPaymentStatus === "CHARGEBACK"
            ? "CANCELED"
            : fresh.order.status;

      await db.paymentTransaction.update({
        where: { id: fresh.id },
        data: {
          status: nextPaymentStatus,
          rawStatus: statusResult.rawStatus ?? null,
          providerPaymentId: paymentId // atualiza para o payment id real quando disponível
        }
      });

      // Só promove status se transição fizer sentido (idempotente/seguro)
      const orderUpdate: any = {
        paymentStatus: nextOrderPaymentStatus,
        paymentReference: paymentId
      };
      if (nextOrderStatus === "PAID" && fresh.order.status !== "PAID" && fresh.order.status !== "CANCELED" && fresh.order.status !== "REFUNDED") {
        orderUpdate.status = "PAID";
      } else if (nextOrderStatus === "CANCELED" && fresh.order.status === "PENDING_PAYMENT") {
        orderUpdate.status = "CANCELED";
      }

      await db.order.update({ where: { id: fresh.orderId }, data: orderUpdate });

      await db.webhookEvent.update({
        where: { provider_eventId: { provider: "MERCADOPAGO", eventId } },
        data: { status: "PROCESSED", processedAt: new Date(), error: null }
      });
    });

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "error";
    await prisma.webhookEvent.updateMany({
      where: { provider: "MERCADOPAGO", eventId },
      data: { status: "FAILED", error: message }
    }).catch(() => null);
    // Retorna 200 para evitar retry storm em erros de mapeamento conhecidos? Não - melhor 500 para retry de falhas transitórias.
    return NextResponse.json({ ok: false, error: "processing_error" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, webhook: "mercadopago" });
}
