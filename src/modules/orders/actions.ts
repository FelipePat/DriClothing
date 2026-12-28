"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ActionState = { ok: boolean; message: string };

export async function simulateMockPaymentAction(orderNumber: string, outcome: "PAID" | "FAILED"): Promise<ActionState> {
  try {
    const order = await prisma.order.findUnique({
      where: { number: orderNumber },
      include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } }
    });
    if (!order) return { ok: false, message: "Pedido não encontrado." };
    if (order.paymentProvider !== "MOCK") {
      return { ok: false, message: "Simulação disponível apenas para provider MOCK." };
    }
    if (order.paymentStatus === "PAID") return { ok: true, message: "Pedido já está pago." };

    const payment = order.payments[0];
    const providerPaymentId = payment?.providerPaymentId ?? `mock_manual_${order.id}`;

    await prisma.$transaction(async (tx) => {
      // Idempotência: registra evento de simulação
      const eventId = `mock:${order.id}:${outcome}`.toLowerCase();
      const existing = await tx.webhookEvent.findUnique({
        where: { provider_eventId: { provider: "MOCK", eventId } }
      }).catch(() => null);
      if (existing && existing.status === "PROCESSED") {
        return;
      }
      await tx.webhookEvent.upsert({
        where: { provider_eventId: { provider: "MOCK", eventId } },
        update: { status: "PROCESSED", processedAt: new Date(), error: null },
        create: {
          provider: "MOCK",
          eventId,
          eventType: `payment.${outcome.toLowerCase()}`,
          status: "PROCESSED",
          processedAt: new Date(),
          payloadJson: { simulated: true, outcome } as any
        }
      });

      if (payment) {
        await tx.paymentTransaction.update({
          where: { id: payment.id },
          data: {
            status: outcome === "PAID" ? "PAID" : "FAILED",
            rawStatus: outcome === "PAID" ? "approved" : "rejected",
            providerPaymentId
          }
        });
      }

      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: outcome === "PAID" ? "PAID" : "FAILED",
          status: outcome === "PAID" ? "PAID" : "PENDING_PAYMENT",
          paymentReference: providerPaymentId
        }
      });
    });

    revalidatePath(`/pedido/${orderNumber}`);
    revalidatePath(`/pedido/${orderNumber}/retorno`);
    return { ok: true, message: outcome === "PAID" ? "Pagamento simulado como aprovado." : "Pagamento simulado como falho." };
  } catch (e: unknown) {
    return { ok: false, message: e instanceof Error ? e.message : "Erro ao simular pagamento." };
  }
}
