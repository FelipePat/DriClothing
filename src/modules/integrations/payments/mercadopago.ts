import { getEnv } from "@/lib/env";

export type PaymentCreateInput = {
  orderId: string;
  orderNumber: string;
  amountCents: number;
  description: string;
  payer: { name: string; email: string; phone?: string };
  method: "PIX" | "CARD";
  notificationUrl: string;
  backUrl: string;
};

export type PaymentCreateResult = {
  provider: "MERCADOPAGO" | "MOCK";
  providerPaymentId: string;
  status: "PENDING" | "FAILED";
  checkoutUrl?: string;
  qrCode?: string;
  qrCodeBase64?: string;
  raw?: unknown;
};

export type PaymentStatusResult = {
  status: "PENDING" | "AUTHORIZED" | "PAID" | "FAILED" | "REFUNDED" | "CHARGEBACK";
  rawStatus?: string;
  externalReference?: string;
  preferenceId?: string;
};

export interface PaymentProvider {
  createPayment(input: PaymentCreateInput): Promise<PaymentCreateResult>;
  getPaymentStatus(providerPaymentId: string): Promise<PaymentStatusResult>;
}

export class MockPaymentProvider implements PaymentProvider {
  async createPayment(input: PaymentCreateInput): Promise<PaymentCreateResult> {
    const id = `mock_${input.orderId}_${Date.now()}`;
    return {
      provider: "MOCK",
      providerPaymentId: id,
      status: "PENDING",
      checkoutUrl: `${input.backUrl}?payment=mock_pending&provider_payment_id=${encodeURIComponent(id)}`,
      raw: { mock: true, method: input.method }
    };
  }

  async getPaymentStatus(providerPaymentId: string): Promise<{ status: "PENDING" | "AUTHORIZED" | "PAID" | "FAILED" | "REFUNDED" | "CHARGEBACK"; rawStatus?: string }> {
    // Mock: stays pending unless explicitly approved via webhook simulation.
    if (providerPaymentId.includes("_approved")) return { status: "PAID", rawStatus: "approved" };
    return { status: "PENDING", rawStatus: "pending" };
  }
}

export class MercadoPagoPaymentProvider implements PaymentProvider {
  private accessToken: string;
  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  async createPayment(input: PaymentCreateInput): Promise<PaymentCreateResult> {
    // Preferência/Checkout Pro simplificada (sandbox/produção conforme token).
    // Doc: https://www.mercadopago.com.br/developers/pt/reference/preferences/_checkout_preferences/post
    const body = {
      external_reference: input.orderId,
      notification_url: input.notificationUrl,
      back_urls: {
        success: `${input.backUrl}?payment=success`,
        failure: `${input.backUrl}?payment=failure`,
        pending: `${input.backUrl}?payment=pending`
      },
      auto_return: "approved",
      payer: { name: input.payer.name, email: input.payer.email },
      items: [
        {
          id: input.orderId,
          title: `Pedido ${input.orderNumber}`,
          quantity: 1,
          currency_id: "BRL",
          unit_price: input.amountCents / 100
        }
      ],
      statement_descriptor: "DRIL CLOTHING",
      metadata: { order_id: input.orderId, order_number: input.orderNumber }
    };

    const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.accessToken}`
      },
      body: JSON.stringify(body)
    });

    const data = (await res.json().catch(() => ({}))) as any;
    if (!res.ok) {
      const msg = data?.message || data?.error || `MP erro ${res.status}`;
      return {
        provider: "MERCADOPAGO",
        providerPaymentId: String(data?.id || `mp_error_${Date.now()}`),
        status: "FAILED",
        raw: { error: msg, status: res.status }
      };
    }

    const isSandbox = this.accessToken.startsWith("TEST-");
    const checkoutUrl = isSandbox ? data?.sandbox_init_point || data?.init_point : data?.init_point || data?.sandbox_init_point;
    return {
      provider: "MERCADOPAGO",
      providerPaymentId: String(data?.id),
      status: "PENDING",
      checkoutUrl,
      raw: { id: data?.id }
    };
  }

  async getPaymentStatus(providerPaymentId: string): Promise<PaymentStatusResult> {
    // providerPaymentId aqui pode ser um payment id (numérico) vindo do webhook.
    const res = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(providerPaymentId)}`, {
      headers: { Authorization: `Bearer ${this.accessToken}` }
    });
    const data = (await res.json().catch(() => ({}))) as any;
    if (!res.ok) return { status: "PENDING", rawStatus: `error_${res.status}` };
    const raw = String(data?.status || "pending");
    const map: Record<string, "PENDING" | "AUTHORIZED" | "PAID" | "FAILED" | "REFUNDED" | "CHARGEBACK"> = {
      approved: "PAID",
      authorized: "AUTHORIZED",
      pending: "PENDING",
      in_process: "PENDING",
      in_mediation: "PENDING",
      rejected: "FAILED",
      cancelled: "FAILED",
      refunded: "REFUNDED",
      charged_back: "CHARGEBACK"
    };
    return {
      status: map[raw] ?? "PENDING",
      rawStatus: raw,
      externalReference: data?.external_reference ? String(data.external_reference) : undefined,
      preferenceId: data?.preference_id ? String(data.preference_id) : undefined
    };
  }
}

export function getPaymentProvider(): PaymentProvider {
  const env = getEnv();
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (env.PAYMENT_PROVIDER === "mercadopago" && token) {
    return new MercadoPagoPaymentProvider(token);
  }
  return new MockPaymentProvider();
}

export function getPaymentProviderName(): "MERCADOPAGO" | "MOCK" {
  const env = getEnv();
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (env.PAYMENT_PROVIDER === "mercadopago" && token) return "MERCADOPAGO";
  return "MOCK";
}
