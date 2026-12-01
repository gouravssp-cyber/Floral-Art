import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, MapPin } from "lucide-react";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { requireUser } from "@/lib/authz";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import type { AddressInput } from "@/lib/validators/checkout";

export const metadata: Metadata = { title: "Order details", robots: { index: false, follow: false } };

type Props = { params: Promise<{ orderNo: string }> };

const STAFF_ROLES = new Set(["ADMIN", "STAFF"]);

export default async function OrderPage({ params }: Props) {
  const { orderNo } = await params;
  const user = await requireUser();
  const order = await db.order.findUnique({
    where: { orderNo },
    include: { items: true, slot: { select: { label: true } } },
  });
  // Only the customer (or staff) may see an order; others get a 404, not a hint that it exists.
  if (!order || (order.userId !== user.id && !STAFF_ROLES.has(user.role))) notFound();

  const addr = order.shippingAddress as unknown as AddressInput;
  const paid = !["PENDING_PAYMENT", "FAILED", "EXPIRED"].includes(order.status);
  const deliveryDate = order.deliveryDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="rounded-card border border-border bg-card p-6 text-center">
        {paid ? (
          <CheckCircle2 className="mx-auto size-12 text-success" aria-hidden />
        ) : (
          <Clock className="mx-auto size-12 text-muted-foreground" aria-hidden />
        )}
        <h1 className="mt-3 text-4xl text-primary">{paid ? "Thank you! Your order is confirmed" : "Order received"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {paid && order.paymentMethod === "COD"
            ? `Your order is placed. Please pay ${formatINR(order.total)} in cash when your flowers arrive.`
            : paid
            ? "We've received your payment and our florists will prepare your flowers fresh."
            : order.status === "PENDING_PAYMENT"
              ? "We're confirming your payment with Razorpay — this page will update shortly."
              : "This order was not completed. No money has been taken, or it will be refunded automatically."}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm">
          <span>Order <strong>{order.orderNo}</strong></span>
          <OrderStatusBadge status={order.status} cod={order.paymentMethod === "COD"} />
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="rounded-card border border-border bg-card p-5 text-sm">
          <h2 className="flex items-center gap-2 font-sans font-semibold"><MapPin className="size-4 text-primary" aria-hidden /> Delivering to</h2>
          <p className="mt-2">{addr.name} · {addr.phone}</p>
          <p className="text-muted-foreground">
            {addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} {addr.pincode}
          </p>
        </section>
        <section className="rounded-card border border-border bg-card p-5 text-sm">
          <h2 className="flex items-center gap-2 font-sans font-semibold"><Clock className="size-4 text-primary" aria-hidden /> Delivery</h2>
          <p className="mt-2">{deliveryDate}</p>
          {order.slot && <p className="text-muted-foreground">{order.slot.label}</p>}
          {order.giftMessage && <p className="mt-2 italic text-muted-foreground">“{order.giftMessage}”</p>}
        </section>
      </div>

      <section className="mt-4 rounded-card border border-border bg-card p-5 text-sm">
        <h2 className="font-sans font-semibold">Items</h2>
        <ul className="mt-3 space-y-2">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between gap-3">
              <span>{it.productName} <span className="text-muted-foreground">({it.variantName}) × {it.quantity}</span></span>
              <span>{formatINR(it.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 border-t border-border pt-3">
          <div className="flex justify-between"><dt className="text-muted-foreground">Items</dt><dd>{formatINR(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between text-success"><dt>Discount</dt><dd>− {formatINR(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{order.deliveryFee ? formatINR(order.deliveryFee) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
            <dt>{order.paymentMethod === "COD" ? (order.codCollectedAt ? "Total paid (cash)" : "To pay on delivery") : "Total paid"}</dt>
            <dd>{formatINR(order.total)}</dd>
          </div>
          <div className="text-xs text-muted-foreground">
            Includes GST {formatINR(order.tax)}
            {order.tax > 0 && (order.igst ? ` (IGST ${formatINR(order.igst)})` : ` (CGST ${formatINR(order.cgst)} + SGST ${formatINR(order.sgst)})`)}
            {order.invoiceNo ? ` · Invoice ${order.invoiceNo}` : ""}
          </div>
        </dl>
      </section>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {order.invoiceNo && (
          <Link href={`/order/${order.orderNo}/invoice`} className="rounded-full border border-border px-6 py-2.5 text-sm hover:border-primary">Download invoice</Link>
        )}
        <Link href="/account" className="rounded-full border border-border px-6 py-2.5 text-sm hover:border-primary">My orders</Link>
        <Link href="/" className="rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-primary-hover">Continue shopping</Link>
      </div>
    </div>
  );
}
