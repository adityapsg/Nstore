import { db } from "./db";

/**
 * Marks an order paid and takes the stock out. Safe to call many times (webhook AND the
 * success page both call it): only the caller that flips PENDING -> PAID does the work.
 */
export async function markOrderPaid(orderId: string, paymentIntentId?: string | null) {
  await db.$transaction(async (tx) => {
    const flipped = await tx.order.updateMany({
      where: { id: orderId, status: "PENDING" },
      data: { status: "PAID", paidAt: new Date(), paymentIntentId: paymentIntentId ?? undefined },
    });
    if (flipped.count === 0) return; // already handled
    const items = await tx.orderItem.findMany({ where: { orderId } });
    for (const it of items) {
      await tx.product.updateMany({ where: { id: it.productId, stock: { gte: it.qty } }, data: { stock: { decrement: it.qty } } });
    }
  });
}

export async function cancelOrder(orderId: string) {
  await db.order.updateMany({ where: { id: orderId, status: "PENDING" }, data: { status: "CANCELLED" } });
}
