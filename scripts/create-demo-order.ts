/**
 * DEV ONLY — places one paid demo order (Razorpay TEST mode) so the admin panel has something to manage.
 * Run: npx tsx --conditions=react-server scripts/create-demo-order.ts <customer-email>
 * The order is clearly marked "DEMO" in the recipient name. Delete it from the DB when done testing.
 */
import { db } from "@/lib/db";
import { createOrder, markOrderPaid } from "@/lib/orders";
import { addDays, nowIst } from "@/lib/time";

async function main() {
  if (!process.env.RAZORPAY_KEY_ID?.startsWith("rzp_test_")) throw new Error("Refusing to run without Razorpay TEST keys");
  const email = process.argv[2]?.toLowerCase();
  if (!email) throw new Error("Usage: npx tsx --conditions=react-server scripts/create-demo-order.ts <customer-email>");
  const user = await db.user.findUniqueOrThrow({ where: { email } });

  const pick = await db.productVariant.findMany({
    where: { isActive: true, product: { slug: { in: ["classic-red-roses-bouquet", "blush-box-arrangement"] } } },
    select: { id: true },
  });
  const slot = await db.deliverySlot.findFirstOrThrow({ where: { label: { startsWith: "4 PM" } } });

  const { order, razorpayOrderId } = await createOrder(user.id, {
    items: pick.map((v) => ({ variantId: v.id, quantity: 1 })),
    address: { name: "DEMO Customer", phone: "7000012345", line1: "Demo House 1, Demo Street", city: "Gurugram", state: "Haryana", stateCode: "06", pincode: "122001" },
    deliveryDate: addDays(nowIst().date, 1),
    slotId: slot.id,
    giftMessage: "Happy birthday! (demo order)",
  });
  await markOrderPaid(razorpayOrderId!, `pay_DEMO${Date.now()}`, "upi");
  console.log(`Demo order ${order.orderNo} created and marked PAID.`);
}

main()
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
