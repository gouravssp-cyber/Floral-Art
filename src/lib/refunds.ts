import "server-only";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { transitionOrder } from "@/lib/orders";
import { razorpay } from "@/lib/razorpay";

/**
 * Refund a cancelled, paid order through Razorpay (full or partial, in paise).
 * Order moves CANCELLED → REFUND_PENDING now; the `refund.processed` webhook moves it to REFUNDED.
 */
export async function refundOrder(orderId: string, opts: { amount?: number; by: string; note?: string }) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { payments: { where: { status: "CAPTURED" }, orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!order) throw new AppError("Order not found.", 404, "NOT_FOUND");
  if (order.status !== "CANCELLED") throw new AppError("Cancel the order first, then refund it.", 409, "NOT_CANCELLED");
  const payment = order.payments[0];
  if (!payment?.razorpayPaymentId) throw new AppError("This order has no captured payment to refund.", 409, "NO_PAYMENT");

  const amount = opts.amount ?? payment.amount;
  if (!Number.isInteger(amount) || amount <= 0 || amount > payment.amount) {
    throw new AppError("Refund amount must be between ₹1 and the amount paid.", 422, "BAD_AMOUNT");
  }

  let refundId: string;
  try {
    const refund = await razorpay().payments.refund(payment.razorpayPaymentId, {
      amount,
      notes: { orderNo: order.orderNo, by: opts.by },
    });
    refundId = refund.id;
  } catch (err) {
    console.error("Razorpay refund failed", err);
    const msg = (err as { error?: { description?: string } })?.error?.description;
    throw new AppError(msg ? `Razorpay: ${msg}` : "Razorpay couldn't process the refund. Try again or refund from the Razorpay dashboard.", 502, "REFUND_FAILED");
  }

  await db.payment.update({ where: { id: payment.id }, data: { refundId, refundAmount: amount } });
  return transitionOrder(orderId, "REFUND_PENDING", { changedBy: opts.by, note: opts.note ?? `Refund ${refundId}` });
}

/** Called from the webhook when Razorpay confirms the refund. */
export async function markRefundProcessed(razorpayPaymentId: string, refundId: string, amount: number) {
  const payment = await db.payment.findFirst({ where: { razorpayPaymentId }, include: { order: true } });
  if (!payment) return;
  await db.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED", refundId, refundAmount: amount } });
  if (payment.order.status === "REFUND_PENDING") {
    await transitionOrder(payment.orderId, "REFUNDED", { note: `Razorpay refund ${refundId} processed` });
  }
}
