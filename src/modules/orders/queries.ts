import { prisma } from "@/lib/prisma";

export type AdminOrderListItem = {
  id: string;
  number: string;
  email: string;
  status: string;
  paymentStatus: string;
  shippingStatus: string;
  totalCents: number;
  shippingMethod: string | null;
  createdAt: Date;
  itemsCount: number;
  customerName: string | null;
};

export async function listAdminOrders(): Promise<AdminOrderListItem[]> {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { items: true } }
    },
    take: 200
  });

  return orders.map((o) => {
    const snap = (o.addressSnapshot as Record<string, unknown> | null) ?? null;
    const customerName = typeof snap?.fullName === "string" ? snap.fullName : null;
    return {
      id: o.id,
      number: o.number,
      email: o.email,
      status: o.status,
      paymentStatus: o.paymentStatus,
      shippingStatus: o.shippingStatus,
      totalCents: o.totalCents,
      shippingMethod: o.shippingMethod,
      createdAt: o.createdAt,
      itemsCount: o._count.items,
      customerName
    };
  });
}

export async function getAdminOrderByNumber(number: string) {
  return prisma.order.findUnique({
    where: { number },
    include: {
      items: { orderBy: { id: "asc" } },
      payments: { orderBy: { createdAt: "desc" }, take: 10 },
      inventoryMovements: { orderBy: { createdAt: "desc" }, take: 20, include: { variant: { select: { sku: true, size: true } } } }
    }
  });
}
