/**
 * DEV ONLY — end-to-end fulfilment check: order → paid → confirmed → preparing → assigned → out for delivery → delivered,
 * plus customer emails and the refund guard. Emails print instead of sending:
 *   $env:MAIL_DISABLED="1"; npx tsx --conditions=react-server scripts/test-fulfilment.ts
 * Cleans up everything it creates.
 */
import { db } from "@/lib/db";
import { createOrder, markOrderPaid, transitionOrder } from "@/lib/orders";
import { refundOrder } from "@/lib/refunds";
import { addDays, nowIst } from "@/lib/time";

const results: string[] = [];
function check(label: string, ok: boolean, detail = "") {
  results.push(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) process.exitCode = 1;
}

async function main() {
  if (process.env.MAIL_DISABLED !== "1") throw new Error('Set $env:MAIL_DISABLED="1" so no real emails are sent');
  if (!process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_")) throw new Error("Needs Razorpay TEST keys");

  const stamp = Date.now();
  const customer = await db.user.create({ data: { email: `fulfil-${stamp}@example.test`, name: "Fulfilment Test" } });
  const rider = await db.user.create({ data: { email: `rider-${stamp}@example.test`, name: "Test Rider", role: "DELIVERY" } });
  const variant = await db.productVariant.findFirstOrThrow({ where: { isActive: true, product: { slug: "pink-carnation-bouquet" } } });
  const slot = await db.deliverySlot.findFirstOrThrow({ where: { isActive: true }, orderBy: { startTime: "asc" } });
  const stockBefore = variant.stock;
  let orderId = "";

  try {
    const { order, razorpayOrderId } = await createOrder(customer.id, {
      items: [{ variantId: variant.id, quantity: 1 }],
      address: { name: "Test Recipient", phone: "7000012345", line1: "Test House 1", city: "New Delhi", state: "Delhi", stateCode: "07", pincode: "110074" },
      deliveryDate: addDays(nowIst().date, 1),
      slotId: slot.id,
    });
    orderId = order.id;
    await markOrderPaid(razorpayOrderId!, `pay_FULFIL${stamp}`, "upi");
    check("paid (confirmation email above)", (await db.order.findUniqueOrThrow({ where: { id: orderId } })).status === "PAID");

    await transitionOrder(orderId, "CONFIRMED", { note: "test" });
    await transitionOrder(orderId, "PREPARING", { note: "test" });
    await db.order.update({ where: { id: orderId }, data: { assignedToId: rider.id } });
    await transitionOrder(orderId, "OUT_FOR_DELIVERY", { changedBy: rider.id });
    await transitionOrder(orderId, "DELIVERED", { changedBy: rider.id, note: "Received by guard" });
    const done = await db.order.findUniqueOrThrow({ where: { id: orderId }, include: { history: true } });
    check("delivered with timestamp", done.status === "DELIVERED" && !!done.deliveredAt);
    check("full history recorded", done.history.length === 6, `${done.history.length} entries`);

    let blocked = false;
    try { await refundOrder(orderId, { by: customer.id }); } catch { blocked = true; }
    check("refund refused unless order is cancelled", blocked);
  } finally {
    if (orderId) {
      await db.payment.deleteMany({ where: { orderId } });
      await db.order.delete({ where: { id: orderId } });
    }
    await db.user.deleteMany({ where: { id: { in: [customer.id, rider.id] } } });
    await db.productVariant.update({ where: { id: variant.id }, data: { stock: stockBefore } });
    await db.invoiceCounter.updateMany({ data: { lastNumber: { decrement: 1 } } });
    await db.$disconnect();
  }
  console.log("\n" + results.join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
