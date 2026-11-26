/**
 * DEV ONLY — checks COD orders, COD limit, order tracking, password reset and review eligibility.
 * Run: $env:MAIL_DISABLED="1"; npx tsx --conditions=react-server scripts/test-new-features.ts
 * Cleans up everything it creates.
 */
import { compare } from "bcryptjs";
import { db } from "@/lib/db";
import { createOrder, transitionOrder } from "@/lib/orders";
import { requestPasswordReset, resetPassword } from "@/lib/passwords";
import { deliveredOrderFor } from "@/lib/reviews";
import { addDays, nowIst } from "@/lib/time";
import { trackOrder } from "@/app/track-order/actions";

const results: string[] = [];
const check = (label: string, ok: boolean, detail = "") => {
  results.push(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) process.exitCode = 1;
};
const fd = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};

async function main() {
  if (process.env.MAIL_DISABLED !== "1") throw new Error('Set $env:MAIL_DISABLED="1"');
  const stamp = Date.now();
  const customer = await db.user.create({ data: { email: `feat-${stamp}@example.test`, name: "Feature Test" } });
  const cheap = await db.productVariant.findFirstOrThrow({ where: { isActive: true, product: { slug: "pink-carnation-bouquet" } } });
  const big = await db.productVariant.findFirstOrThrow({ where: { isActive: true, product: { slug: "100-pink-roses-bouquet" } } });
  const slot = await db.deliverySlot.findFirstOrThrow({ where: { isActive: true }, orderBy: { startTime: "asc" } });
  const stock = { cheap: cheap.stock, big: big.stock };
  const orderIds: string[] = [];
  const base = {
    address: { name: "Test Recipient", phone: "7000012345", line1: "Test House 1", city: "New Delhi", state: "Delhi", stateCode: "07", pincode: "110074" },
    deliveryDate: addDays(nowIst().date, 1),
    slotId: slot.id,
  };

  try {
    // COD order
    const { order, razorpayOrderId } = await createOrder(customer.id, { ...base, items: [{ variantId: cheap.id, quantity: 1 }], paymentMethod: "COD" });
    orderIds.push(order.id);
    const after = await db.productVariant.findUniqueOrThrow({ where: { id: cheap.id } });
    check("COD order placed without Razorpay", order.status === "PAID" && order.paymentMethod === "COD" && razorpayOrderId === null, order.orderNo);
    check("COD gets invoice number", !!order.invoiceNo, order.invoiceNo ?? "");
    check("COD deducts stock immediately", after.stock === stock.cheap - 1 && after.reserved === cheap.reserved);

    // COD limit (₹6,999 bouquet > ₹5,000 default limit)
    let limited = "";
    try { await createOrder(customer.id, { ...base, items: [{ variantId: big.id, quantity: 1 }], paymentMethod: "COD" }); } catch (e) { limited = (e as Error).message; }
    check("COD refused above limit", limited.includes("up to"), limited);

    // Tracking
    const ok = await trackOrder({}, fd({ orderNo: order.orderNo, phone: "+91 70000 12345" }));
    check("track with order no. + phone", ok.order?.orderNo === order.orderNo && ok.order?.cod === true);
    const bad = await trackOrder({}, fd({ orderNo: order.orderNo, phone: "9999999999" }));
    check("track refuses wrong phone", !bad.order && !!bad.error);

    // Reviews: not eligible until delivered
    check("no review before delivery", !(await deliveredOrderFor(customer.id, cheap.productId)));
    await transitionOrder(order.id, "CONFIRMED");
    await transitionOrder(order.id, "PREPARING");
    await transitionOrder(order.id, "OUT_FOR_DELIVERY");
    await transitionOrder(order.id, "DELIVERED");
    const delivered = await db.order.findUniqueOrThrow({ where: { id: order.id } });
    check("COD delivery records cash collected", !!delivered.codCollectedAt);
    check("review allowed after delivery", !!(await deliveredOrderFor(customer.id, cheap.productId)));

    // Password reset
    await requestPasswordReset(customer.email!);
    const tokenRow = await db.passwordResetToken.findFirst({ where: { userId: customer.id } });
    check("reset token stored hashed", !!tokenRow && tokenRow.tokenHash.length === 64);
    // We can't read the raw token from the DB (only its hash) — create a known one to test reset.
    const crypto = await import("node:crypto");
    const raw = crypto.randomBytes(32).toString("hex");
    await db.passwordResetToken.create({ data: { userId: customer.id, tokenHash: crypto.createHash("sha256").update(raw).digest("hex"), expires: new Date(Date.now() + 600_000) } });
    await resetPassword(raw, "NewPass123");
    const u = await db.user.findUniqueOrThrow({ where: { id: customer.id } });
    check("reset sets a working password", !!u.passwordHash && (await compare("NewPass123", u.passwordHash)));
    let reused = false;
    try { await resetPassword(raw, "Another123"); } catch { reused = true; }
    check("reset link can't be reused", reused);
  } finally {
    await db.payment.deleteMany({ where: { orderId: { in: orderIds } } });
    await db.order.deleteMany({ where: { id: { in: orderIds } } });
    await db.user.delete({ where: { id: customer.id } });
    await db.productVariant.update({ where: { id: cheap.id }, data: { stock: stock.cheap } });
    await db.invoiceCounter.updateMany({ data: { lastNumber: { decrement: 1 } } });
    await db.$disconnect();
  }
  console.log("\n" + results.join("\n"));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
