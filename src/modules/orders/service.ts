import { prisma } from "@/lib/prisma";

export type OrderStatus =
  | "DRAFT"
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELED"
  | "REFUNDED";

export type PaymentStatus =
  | "PENDING"
  | "AUTHORIZED"
  | "PAID"
  | "FAILED"
  | "REFUNDED"
  | "CHARGEBACK";

export type ShippingStatus = "PENDING" | "READY" | "SHIPPED" | "DELIVERED" | "RETURNED";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  DRAFT: "Rascunho",
  PENDING_PAYMENT: "Aguardando pagamento",
  PAID: "Pago",
  PROCESSING: "Em separação",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  CANCELED: "Cancelado",
  REFUNDED: "Reembolsado"
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pendente",
  AUTHORIZED: "Autorizado",
  PAID: "Pago",
  FAILED: "Falhou",
  REFUNDED: "Reembolsado",
  CHARGEBACK: "Chargeback"
};

export const SHIPPING_STATUS_LABELS: Record<ShippingStatus, string> = {
  PENDING: "Pendente",
  READY: "Pronto para envio",
  SHIPPED: "Enviado",
  DELIVERED: "Entregue",
  RETURNED: "Devolvido"
};

const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  DRAFT: ["PENDING_PAYMENT", "CANCELED"],
  PENDING_PAYMENT: ["PAID", "CANCELED"],
  PAID: ["PROCESSING", "REFUNDED", "CANCELED"],
  PROCESSING: ["SHIPPED", "CANCELED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["REFUNDED"],
  CANCELED: [],
  REFUNDED: []
};

const SHIPPING_TRANSITIONS: Record<ShippingStatus, ShippingStatus[]> = {
  PENDING: ["READY"],
  READY: ["SHIPPED", "PENDING"],
  SHIPPED: ["DELIVERED", "RETURNED"],
  DELIVERED: ["RETURNED"],
  RETURNED: []
};

export function canTransitionOrderStatus(from: string, to: string): boolean {
  return (ORDER_TRANSITIONS[from as OrderStatus] ?? []).includes(to as OrderStatus);
}

export function canTransitionShippingStatus(from: string, to: string): boolean {
  return (SHIPPING_TRANSITIONS[from as ShippingStatus] ?? []).includes(to as ShippingStatus);
}

export function allowedOrderTransitions(from: string): OrderStatus[] {
  return ORDER_TRANSITIONS[from as OrderStatus] ?? [];
}

export function allowedShippingTransitions(from: string): ShippingStatus[] {
  return SHIPPING_TRANSITIONS[from as ShippingStatus] ?? [];
}

export function mapPaymentStatusToOrderStatus(paymentStatus: string): "PAID" | "CANCELED" | null {
  if (paymentStatus === "PAID") return "PAID";
  if (paymentStatus === "FAILED") return "CANCELED";
  return null;
}

export async function getOrderByNumber(number: string) {
  return prisma.order.findUnique({
    where: { number },
    include: {
      items: { orderBy: { id: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 5 }
    }
  });
}
