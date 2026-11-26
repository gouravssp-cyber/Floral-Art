import "server-only";
import crypto from "node:crypto";
import { Prisma, type OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { assertDeliverable } from "@/lib/delivery";
import { AppError } from "@/lib/errors";
import { canTransition } from "@/lib/order-status";
import { quote } from "@/lib/pricing";
import { razorpay } from "@/lib/razorpay";
import { isStaff } from "@/lib/roles";
import { isNotifiable, sendOrderEmail } from "@/lib/notifications";
import { getSettings } from "@/lib/settings";
import { dateOnly, financialYear, nowIst } from "@/lib/time";
import type { CheckoutInput } from "@/lib/validators/checkout";

type Tx = Prisma.TransactionClient;

function newOrderNo(): string {
  const day = nowIst().date.replaceAll("-", "");
  return `FA-${day}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

/** Reserve stock atomically; fails if not enough unreserved stock. */
async function reserveStock(tx: Tx, variantId: string, qty: number) {
  const n = await tx.$executeRaw`
    UPDATE ProductVariant SET reserved = reserved + ${qty}
    WHERE id = ${variantId} AND stock - reserved >= ${qty}`;
  if (n !== 1) throw new AppError("Some items just went out of stock. Please update your cart.", 409, "OUT_OF_STOCK");
}

async function releaseStock(tx: Tx, orderId: string) {
  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const it of items) {
    await tx.$executeRaw`UPDATE ProductVariant SET reserved = GREATEST(reserved - ${it.quantity}, 0) WHERE id = ${it.variantId}`;
  }
}

async function commitStock(tx: Tx, orderId: string) {
  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const it of items) {
    await tx.$executeRaw`
      UPDATE ProductVariant
      SET stock = GREATEST(stock - ${it.quantity}, 0), reserved = GREATEST(reserved - ${it.quantity}, 0)
      WHERE id = ${it.variantId}`;
  }
}

async function nextInvoiceNo(tx: Tx): Promise<string> {
  const fy = financialYear();
  const { invoicePrefix } = await getSettings(["invoicePrefix"]);
  const row = await tx.invoiceCounter.upsert({
    where: { financialYear: fy },
    create: { financialYear: fy, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  });
  return `${invoicePrefix}/${fy}/${String(row.lastNumber).padStart(4, "0")}`;
}

/**
 * Creates an order in PENDING_PAYMENT, reserves stock, and creates the matching Razorpay order.
 * Prices are always recomputed here from the database.
 */
export async function createOrder(userId: string, input: CheckoutInput) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (isStaff(user.role)) {
    throw new AppError("Staff and admin accounts can't place orders.", 403, "STAFF_CANNOT_ORDER");
  }
  const isWholesale = user.role === "WHOLESALE" && user.wholesaleStatus === "APPROVED";

  const { zone, slot } = await assertDeliverable(input.address.pincode, input.deliveryDate, input.slotId);
  const { sellerStateCode } = await getSettings(["sellerStateCode"]);

  const q = await quote({
    items: input.items,
    isWholesale,
    couponCode: input.couponCode,
    deliveryFee: zone.fee + slot.extraFee,
    sameState: input.address.stateCode === sellerStateCode,
  });

  const cod = input.paymentMethod === "COD";
  if (cod) {
    const { codEnabled, codMaxOrder } = await getSettings(["codEnabled", "codMaxOrder"]);
    if (codEnabled !== "1") throw new AppError("Cash on delivery isn't available right now. Please pay online.", 422, "COD_DISABLED");
    if (isWholesale) throw new AppError("Wholesale orders must be paid online.", 422, "COD_WHOLESALE");
    if (q.total > Number(codMaxOrder) * 100) {
      throw new AppError(`Cash on delivery is available for orders up to ₹${Number(codMaxOrder).toLocaleString("en-IN")}. Please pay online.`, 422, "COD_LIMIT");
    }
  }

  const order = await db.$transaction(async (tx) => {
    for (const l of q.lines) await reserveStock(tx, l.variantId, l.quantity);
    const created = await tx.order.create({
      data: {
        orderNo: newOrderNo(),
        userId,
        customerType: q.customerType,
        subtotal: q.subtotal,
        discount: q.discount,
        deliveryFee: q.deliveryFee,
        tax: q.tax,
        cgst: q.cgst,
        sgst: q.sgst,
        igst: q.igst,
        placeOfSupply: input.address.stateCode,
        total: q.total,
        couponId: q.couponId,
        deliveryDate: dateOnly(input.deliveryDate),
        slotId: slot.id,
        shippingAddress: input.address,
        giftMessage: input.giftMessage,
        gstin: isWholesale ? user.gstin : null,
        items: {
          create: q.lines.map((l) => ({
            variantId: l.variantId,
            productName: l.productName,
            variantName: l.variantName,
            unitPrice: l.unitPrice,
            quantity: l.quantity,
            hsnCode: l.hsnCode,
            gstRateBp: l.gstRateBp,
            taxAmount: l.taxAmount,
            lineTotal: l.lineTotal,
          })),
        },
        paymentMethod: cod ? "COD" : "ONLINE",
        history: { create: { to: "PENDING_PAYMENT", changedBy: userId } },
      },
    });
    if (!cod) return created;
    // COD: no gateway step — the order is placed now; cash is collected on delivery.
    await commitStock(tx, created.id);
    if (created.couponId) await tx.coupon.update({ where: { id: created.couponId }, data: { usedCount: { increment: 1 } } });
    const placed = await tx.order.update({
      where: { id: created.id },
      data: { status: "PAID", invoiceNo: await nextInvoiceNo(tx), invoicedAt: new Date() },
    });
    await tx.orderStatusHistory.create({ data: { orderId: created.id, from: "PENDING_PAYMENT", to: "PAID", note: "Cash on delivery — collect on delivery", changedBy: userId } });
    return placed;
  });

  if (cod) {
    await sendOrderEmail(order.id, "PAID");
    return { order, razorpayOrderId: null as string | null };
  }

  try {
    const rzp = await razorpay().orders.create({
      amount: order.total,
      currency: "INR",
      receipt: order.orderNo,
      notes: { orderId: order.id, orderNo: order.orderNo },
    });
    await db.payment.create({ data: { orderId: order.id, razorpayOrderId: rzp.id, amount: order.total } });
    return { order, razorpayOrderId: rzp.id as string | null };
  } catch (err) {
    // Couldn't reach Razorpay: fail the order and free the stock.
    await db.$transaction(async (tx) => {
      await releaseStock(tx, order.id);
      await tx.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
      await tx.orderStatusHistory.create({ data: { orderId: order.id, from: "PENDING_PAYMENT", to: "FAILED", note: "Payment gateway error" } });
    });
    console.error("Razorpay order create failed", err);
    throw new AppError("Payment gateway is unavailable. Please try again.", 502, "GATEWAY_ERROR");
  }
}

/**
 * The single entry point for status changes. Validates the transition, applies stock side effects,
 * and writes OrderStatusHistory.
 */
export async function transitionOrder(
  orderId: string,
  to: OrderStatus,
  opts: { changedBy?: string | null; note?: string } = {},
) {
  const result = await db.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({ where: { id: orderId } });
    if (order.status === to) return { order, changed: false };
    if (!canTransition(order.status, to)) {
      throw new AppError(`Cannot change order from ${order.status} to ${to}.`, 409, "INVALID_TRANSITION");
    }
    // Unpaid order ending → free reserved stock. (Paid → CANCELLED keeps stock committed; restock manually.)
    if (order.status === "PENDING_PAYMENT" && ["EXPIRED", "FAILED", "CANCELLED"].includes(to)) {
      await releaseStock(tx, orderId);
    }
    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: to,
        ...(to === "DELIVERED" ? { deliveredAt: new Date(), ...(order.paymentMethod === "COD" ? { codCollectedAt: new Date() } : {}) } : {}),
      },
    });
    await tx.orderStatusHistory.create({
      data: { orderId, from: order.status, to, note: opts.note, changedBy: opts.changedBy ?? null },
    });
    return { order: updated, changed: true, from: order.status };
  });
  // Customer emails after commit. Unpaid orders that expire/fail don't get an email.
  const wasPaid = result.changed && result.from !== "PENDING_PAYMENT";
  if (wasPaid && isNotifiable(to)) await sendOrderEmail(orderId, to);
  return result.order;
}

/**
 * Idempotent: safe to call from both /verify and the webhook, any number of times.
 * Returns the order (already-paid orders are returned unchanged).
 */
export async function markOrderPaid(razorpayOrderId: string, razorpayPaymentId: string, method?: string) {
  let justPaid = false;
  const order = await db.$transaction(
    async (tx) => {
      // Lock the payment row so concurrent verify + webhook calls serialise.
      await tx.$queryRaw`SELECT id FROM Payment WHERE razorpayOrderId = ${razorpayOrderId} FOR UPDATE`;
      const payment = await tx.payment.findUnique({ where: { razorpayOrderId }, include: { order: true } });
      if (!payment) throw new AppError("Payment not found.", 404, "PAYMENT_NOT_FOUND");
      const { order } = payment;

      if (payment.status === "CAPTURED") return order;

      if (order.status !== "PENDING_PAYMENT") {
        // Paid after the order expired/failed: record it so admin can refund or reinstate.
        await tx.payment.update({ where: { id: payment.id }, data: { status: "CAPTURED", razorpayPaymentId, method } });
        await tx.orderStatusHistory.create({
          data: { orderId: order.id, from: order.status, to: order.status, note: `Payment ${razorpayPaymentId} captured after order was ${order.status} — review/refund` },
        });
        return order;
      }

      await tx.payment.update({ where: { id: payment.id }, data: { status: "CAPTURED", razorpayPaymentId, method } });
      await commitStock(tx, order.id);
      if (order.couponId) await tx.coupon.update({ where: { id: order.couponId }, data: { usedCount: { increment: 1 } } });
      const invoiceNo = await nextInvoiceNo(tx);
      const paid = await tx.order.update({
        where: { id: order.id },
        data: { status: "PAID", invoiceNo, invoicedAt: new Date() },
      });
      await tx.orderStatusHistory.create({ data: { orderId: order.id, from: "PENDING_PAYMENT", to: "PAID", note: `Razorpay ${razorpayPaymentId}` } });
      justPaid = true;
      return paid;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
  // Only the call that actually marked it paid sends the confirmation (verify + webhook won't double-send).
  if (justPaid) await sendOrderEmail(order.id, "PAID");
  return order;
}

export async function markPaymentFailed(razorpayOrderId: string, razorpayPaymentId?: string) {
  await db.payment.updateMany({
    where: { razorpayOrderId, status: { not: "CAPTURED" } },
    data: { status: "FAILED", razorpayPaymentId },
  });
  // Order stays PENDING_PAYMENT so the customer can retry; the cron expires it later.
}

/** Expire unpaid orders older than the configured window and release their stock. */
export async function expireStaleOrders(): Promise<number> {
  const { pendingPaymentMinutes } = await getSettings(["pendingPaymentMinutes"]);
  const cutoff = new Date(Date.now() - Number(pendingPaymentMinutes) * 60_000);
  const stale = await db.order.findMany({
    where: { status: "PENDING_PAYMENT", createdAt: { lt: cutoff } },
    select: { id: true },
  });
  for (const o of stale) {
    try {
      await transitionOrder(o.id, "EXPIRED", { note: "Payment window elapsed" });
    } catch (err) {
      console.error("Failed to expire order", o.id, err);
    }
  }
  return stale.length;
}
