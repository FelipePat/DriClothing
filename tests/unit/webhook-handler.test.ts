import { describe, expect, it, vi } from "vitest";
import { processMercadoPagoWebhookEvent } from "@/modules/integrations/payments/mercadopago-webhook-handler";

function makeFakePrisma(opts?: { existingEvent?: any; tx?: any; order?: any }) {
  const events: any[] = opts?.existingEvent ? [opts.existingEvent] : [];
  const txRecord = opts?.tx ?? { id: "tx1", orderId: "order1", order: { id: "order1", status: "PENDING_PAYMENT", paymentStatus: "PENDING" } };

  const prisma: any = {
    webhookEvent: {
      findUnique: vi.fn(async ({ where }: any) => {
        return events.find((e) => e.provider === where.provider_eventId.provider && e.eventId === where.provider_eventId.eventId) ?? null;
      }),
      create: vi.fn(async ({ data }: any) => {
        const exists = events.find((e) => e.provider === data.provider && e.eventId === data.eventId);
        if (exists) {
          const err: any = new Error("Unique");
          err.code = "P2002";
          throw err;
        }
        const row = { ...data, id: `evt_${events.length + 1}`, processedAt: null, error: null };
        events.push(row);
        return row;
      }),
      updateMany: vi.fn(async ({ where, data }: any) => {
        let count = 0;
        for (const e of events) {
          if (e.provider === where.provider && e.eventId === where.eventId && (!where.status?.in || where.status.in.includes(e.status))) {
            Object.assign(e, data);
            count++;
          }
        }
        return { count };
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const e = events.find((x) => x.provider === where.provider_eventId.provider && x.eventId === where.provider_eventId.eventId);
        if (!e) throw new Error("not found");
        Object.assign(e, data);
        return e;
      })
    },
    paymentTransaction: {
      findFirst: vi.fn(async () => txRecord),
      update: vi.fn(async () => ({}))
    },
    order: {
      update: vi.fn(async () => ({}))
    },
    $transaction: vi.fn(async (fn: any) => fn({
      paymentTransaction: {
        findUnique: vi.fn(async () => txRecord),
        update: vi.fn(async () => ({}))
      },
      order: {
        update: vi.fn(async () => ({}))
      },
      webhookEvent: prisma.webhookEvent
    }))
  };

  return { prisma, events, txRecord };
}

const providerOk = { getPaymentStatus: vi.fn(async () => ({ status: "PAID" as const, rawStatus: "approved" })) };

describe("processMercadoPagoWebhookEvent (fluxo real do handler)", () => {
  it("processa evento novo e marca como PROCESSED", async () => {
    const { prisma, events } = makeFakePrisma();
    const res = await processMercadoPagoWebhookEvent({
      deps: { prisma, provider: providerOk },
      eventId: "evt1",
      eventType: "payment",
      paymentId: "pay_1",
      payload: { id: "evt1" }
    });
    expect(res.httpStatus).toBe(200);
    expect(res.body).toMatchObject({ ok: true });
    expect(events[0].status).toBe("PROCESSED");
  });

  it("não reprocessa evento já PROCESSED (idempotente)", async () => {
    const { prisma } = makeFakePrisma({ existingEvent: { provider: "MERCADOPAGO", eventId: "evt1", status: "PROCESSED" } });
    const provider = { getPaymentStatus: vi.fn() };
    const res = await processMercadoPagoWebhookEvent({
      deps: { prisma, provider },
      eventId: "evt1",
      eventType: "payment",
      paymentId: "pay_1",
      payload: { id: "evt1" }
    });
    expect(res.body).toMatchObject({ ok: true, idempotent: true, reason: "already_processed" });
    expect(provider.getPaymentStatus).not.toHaveBeenCalled();
  });

  it("não duplica evento RECEIVED em voo (idempotente)", async () => {
    const { prisma } = makeFakePrisma({ existingEvent: { provider: "MERCADOPAGO", eventId: "evt1", status: "RECEIVED" } });
    const provider = { getPaymentStatus: vi.fn() };
    const res = await processMercadoPagoWebhookEvent({
      deps: { prisma, provider },
      eventId: "evt1",
      eventType: "payment",
      paymentId: "pay_1",
      payload: { id: "evt1" }
    });
    expect(res.body).toMatchObject({ ok: true, idempotent: true, reason: "already_received_inflight" });
    expect(provider.getPaymentStatus).not.toHaveBeenCalled();
  });

  it("reprocessa evento FAILED", async () => {
    const { prisma, events } = makeFakePrisma({ existingEvent: { provider: "MERCADOPAGO", eventId: "evt1", status: "FAILED" } });
    const res = await processMercadoPagoWebhookEvent({
      deps: { prisma, provider: providerOk },
      eventId: "evt1",
      eventType: "payment",
      paymentId: "pay_1",
      payload: { id: "evt1" }
    });
    expect(res.body).toMatchObject({ ok: true });
    expect(events[0].status).toBe("PROCESSED");
  });

  it("marca IGNORED quando não há payment id", async () => {
    const { prisma, events } = makeFakePrisma();
    const res = await processMercadoPagoWebhookEvent({
      deps: { prisma, provider: providerOk },
      eventId: "evt2",
      eventType: "merchant_order",
      paymentId: null,
      payload: { id: "evt2" }
    });
    expect(res.body).toMatchObject({ ok: true, ignored: true });
    expect(events[0].status).toBe("IGNORED");
  });

  it("marca IGNORED quando transação não é encontrada", async () => {
    const { prisma, events } = makeFakePrisma();
    prisma.paymentTransaction.findFirst = vi.fn(async () => null);
    const res = await processMercadoPagoWebhookEvent({
      deps: { prisma, provider: providerOk },
      eventId: "evt3",
      eventType: "payment",
      paymentId: "pay_x",
      payload: { id: "evt3" }
    });
    expect(res.body).toMatchObject({ ok: true, ignored: true, reason: "transaction_not_found" });
    expect(events[0].status).toBe("IGNORED");
  });
});
