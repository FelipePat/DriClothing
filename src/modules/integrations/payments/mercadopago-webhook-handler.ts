import { decideWebhookProcessing } from "./webhook-idempotency";

export type WebhookHandlerDeps = {
  prisma: any;
  provider: {
    getPaymentStatus: (providerPaymentId: string) => Promise<{
      status: "PENDING" | "AUTHORIZED" | "PAID" | "FAILED" | "REFUNDED" | "CHARGEBACK";
      rawStatus?: string;
      externalReference?: string;
      preferenceId?: string;
    }>;
  };
};

export type WebhookProcessResult = {
  ok: boolean;
  httpStatus: number;
  body: Record<string, unknown>;
};

function isPrismaUnique(e: unknown): boolean {
  return typeof e === "object" && e !== null && "code" in e && (e as { code?: string }).code === "P2002";
}

export async function processMercadoPagoWebhookEvent(params: {
  deps: WebhookHandlerDeps;
  eventId: string;
  eventType: string;
  paymentId: string | null;
  payload: unknown;
}): Promise<WebhookProcessResult> {
  const { deps, eventId, eventType, paymentId, payload } = params;
  const { prisma, provider } = deps;

  const key = { provider_eventId: { provider: "MERCADOPAGO" as const, eventId } };

  const existing = await prisma.webhookEvent.findUnique({ where: key });
  const decision = decideWebhookProcessing((existing?.status as any) ?? null);
  if (decision.action === "skip") {
    return {
      ok: true,
      httpStatus: 200,
      body: { ok: true, idempotent: true, reason: decision.reason }
    };
  }

  // Claim/registro do evento (lock otimista por unique constraint + status)
  if (!existing) {
    try {
      await prisma.webhookEvent.create({
        data: {
          provider: "MERCADOPAGO",
          eventId,
          eventType,
          status: "RECEIVED",
          payloadJson: payload as any
        }
      });
    } catch (e: unknown) {
      // corrida: outro request criou antes
      if (isPrismaUnique(e)) {
        return { ok: true, httpStatus: 200, body: { ok: true, idempotent: true, reason: "already_received_inflight" } };
      }
      throw e;
    }
  } else {
    // existing é FAILED/IGNORED (únicos reprocessáveis pelo helper)
    const claimed = await prisma.webhookEvent.updateMany({
      where: { provider: "MERCADOPAGO", eventId, status: { in: ["FAILED", "IGNORED"] } },
      data: { status: "RECEIVED", eventType, payloadJson: payload as any, error: null }
    });
    if (claimed.count !== 1) {
      return { ok: true, httpStatus: 200, body: { ok: true, idempotent: true, reason: "already_received_inflight" } };
    }
  }

  if (!paymentId) {
    await prisma.webhookEvent.update({
      where: key,
      data: { status: "IGNORED", processedAt: new Date(), error: "no_payment_id" }
    });
    return { ok: true, httpStatus: 200, body: { ok: true, ignored: true } };
  }

  const statusResult = await provider.getPaymentStatus(paymentId);

  const tx = await prisma.paymentTransaction.findFirst({
    where: {
      OR: [{ providerPaymentId: paymentId }, { order: { paymentReference: paymentId } }]
    },
    include: { order: true }
  });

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
      where: key,
      data: { status: "IGNORED", processedAt: new Date(), error: "transaction_not_found" }
    });
    return { ok: true, httpStatus: 200, body: { ok: true, ignored: true, reason: "transaction_not_found" } };
  }

  await prisma.$transaction(async (db: any) => {
    const fresh = await db.paymentTransaction.findUnique({ where: { id: transaction!.id }, include: { order: true } });
    if (!fresh) return;

    const nextPaymentStatus = statusResult.status;
    const nextOrderPaymentStatus = nextPaymentStatus;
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
        providerPaymentId: paymentId
      }
    });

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
      where: key,
      data: { status: "PROCESSED", processedAt: new Date(), error: null }
    });
  });

  return { ok: true, httpStatus: 200, body: { ok: true } };
}
