import { prisma } from "@/lib/prisma";

export async function getOrderByNumber(number: string) {
  return prisma.order.findUnique({
    where: { number },
    include: {
      items: { orderBy: { id: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 5 }
    }
  });
}

export function canTransitionOrderStatus(from: string, to: string): boolean {
  const allowed: Record<string, string[]> = {
    DRAFT: ["PENDING_PAYMENT", "CANCELED"],
    PENDING_PAYMENT: ["PAID", "CANCELED", "FAILED" as any].filter(Boolean),
    PAID: ["PROCESSING", "CANCELED", "REFUNDED"],
    PROCESSING: ["SHIPPED", "CANCELED"],
    SHIPPED: ["DELIVERED", "RETURNED" as any],
    DELIVERED: ["REFUNDED"],
    CANCELED: [],
    REFUNDED: []
  };
  // normalize: we don't have FAILED/RETURNED as order.status; keep simple
  const map: Record<string, string[]> = {
    DRAFT: ["PENDING_PAYMENT", "CANCELED"],
    PENDING_PAYMENT: ["PAID", "CANCELED"],
    PAID: ["PROCESSING", "REFUNDED", "CANCELED"],
    PROCESSING: ["SHIPPED", "CANCELED"],
    SHIPPED: ["DELIVERED"],
    DELIVERED: ["REFUNDED"],
    CANCELED: [],
    REFUNDED: []
  };
  return (map[from] ?? []).includes(to);
}

export function mapPaymentStatusToOrderStatus(paymentStatus: string): "PAID" | "CANCELED" | null {
  if (paymentStatus === "PAID") return "PAID";
  if (paymentStatus === "FAILED") return "CANCELED";
  return null;
}
