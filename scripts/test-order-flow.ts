/**
 * DEV ONLY — end-to-end check of the order service against the local DB and Razorpay TEST mode.
 * Run: npx tsx --conditions=react-server scripts/test-order-flow.ts
 * Creates a throwaway user + orders, verifies pricing/stock/invoice/idempotency/expiry, then cleans up.
 */
import { db } from "@/lib/db";
import { createOrder, expireStaleOrders, markOrderPaid, transitionOrder } from "@/lib/orders";
import { addDays, nowIst } from "@/lib/time";

function check(label: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) process.exitCode = 1;
}

async function main() {
  if (!process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_")) throw new Error("Refusing to run without Razorpay TEST keys");

  const user = await db.user.create({ data: { email: `test-${Date.now()}@example.test`, name: "Flow Test" } });
  const rose = await db.productVariant.findFirstOrThrow({ where: { sku: "FA-DUTCH-ROSE" } });
  const lily = await db.productVariant.findFirstOrThrow({ where: { sku: "FA-ORIENTAL-LILY" } });
  const slot = await db.deliverySlot.findFirstOrThrow({ where: { label: { startsWith: "9 AM" } } });
  const before = { rose: rose.stock, lily: lily.stock };
  const orderIds: string[] = [];

  try {
    const input = {
      items: [{ variantId: rose.id, quantity: 12 }, { variantId: lily.id, quantity: 3 }],
      address: { name: "Test", phone: "9876543210", line1: "A-4 Chattarpur", city: "New Delhi", state: "Delhi", stateCode: "07", pincode: "110074" },
      deliveryDate: addDays(nowIst().date, 1),
      slotId: slot.id,
    };

    // 1. Create order
    const { order, razorpayOrderId } = await createOrder(user.id, input);
    orderIds.push(order.id);
    check("order created as PENDING_PAYMENT", order.status === "PENDING_PAYMENT", order.orderNo);
    check("server total = 12×₹50 + 3×₹250 = ₹1,350", order.total === 135000, `${order.total} paise`);
    check("razorpay test order id", razorpayOrderId!.startsWith("order_"), razorpayOrderId!);
    const r1 = await db.productVariant.findUniqueOrThrow({ where: { id: rose.id } });
    check("stock reserved (not yet deducted)", r1.reserved >= 12 && r1.stock === before.rose, `stock ${r1.stock}, reserved ${r1.reserved}`);

    // 2. Mark paid (as webhook/verify would)
    const paid = await markOrderPaid(razorpayOrderId!, "pay_TEST123", "upi");
    check("order PAID with GST invoice number", paid.status === "PAID" && !!paid.invoiceNo, paid.invoiceNo ?? "");
    const r2 = await db.productVariant.findUniqueOrThrow({ where: { id: rose.id } });
    check("stock deducted, reservation released", r2.stock === before.rose - 12 && r2.reserved === r1.reserved - 12, `stock ${r2.stock}, reserved ${r2.reserved}`);

    // 3. Idempotency: second call (e.g. webhook after verify) changes nothing
    const again = await markOrderPaid(razorpayOrderId!, "pay_TEST123", "upi");
    const r3 = await db.productVariant.findUniqueOrThrow({ where: { id: rose.id } });
    check("second markOrderPaid is a no-op", again.invoiceNo === paid.invoiceNo && r3.stock === r2.stock);

    // 4. Status transitions
    await transitionOrder(order.id, "CONFIRMED", { changedBy: user.id });
    let invalidBlocked = false;
    try { await transitionOrder(order.id, "DELIVERED"); } catch { invalidBlocked = true; }
    check("invalid jump CONFIRMED → DELIVERED is blocked", invalidBlocked);
    const history = await db.orderStatusHistory.count({ where: { orderId: order.id } });
    check("status history written", history === 3, `${history} entries`);

    // 5. Expiry releases stock
    const { order: o2 } = await createOrder(user.id, { ...input, items: [{ variantId: lily.id, quantity: 2 }] });
    orderIds.push(o2.id);
    await db.order.update({ where: { id: o2.id }, data: { createdAt: new Date(Date.now() - 60 * 60_000) } });
    const lilyMid = await db.productVariant.findUniqueOrThrow({ where: { id: lily.id } });
    const expired = await expireStaleOrders();
    const o2After = await db.order.findUniqueOrThrow({ where: { id: o2.id } });
    const lilyAfter = await db.productVariant.findUniqueOrThrow({ where: { id: lily.id } });
    check("stale unpaid order expired", expired >= 1 && o2After.status === "EXPIRED");
    check("expired order's stock released", lilyAfter.reserved === lilyMid.reserved - 2);

    // 6. Out-of-stock is refused
    let oos = false;
    try { await createOrder(user.id, { ...input, items: [{ variantId: rose.id, quantity: 4999 }] }); } catch { oos = true; }
    check("ordering more than stock is refused", oos);
  } finally {
    // Clean up test data and restore stock.
    await db.payment.deleteMany({ where: { orderId: { in: orderIds } } });
    await db.order.deleteMany({ where: { id: { in: orderIds } } });
    await db.user.delete({ where: { id: user.id } });
    await db.productVariant.update({ where: { id: rose.id }, data: { stock: before.rose } });
    await db.productVariant.update({ where: { id: lily.id }, data: { stock: before.lily } });
    const fy = await db.invoiceCounter.findMany();
    for (const c of fy) await db.invoiceCounter.update({ where: { financialYear: c.financialYear }, data: { lastNumber: { decrement: 1 } } });
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
