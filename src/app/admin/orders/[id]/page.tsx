import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OrderStatusBadge, PaymentChip } from "@/components/shop/order-status-badge";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { directionsUrl, hasPin } from "@/lib/maps";
import { formatINR } from "@/lib/money";
import { ORDER_TRANSITIONS } from "@/lib/order-status";
import type { AddressInput } from "@/lib/validators/checkout";
import { AssignForm, NotesForm, RefundForm, StatusForm } from "./order-forms";

export const metadata = { title: "Order" };

type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderDetail({ params }: Props) {
  const me = await requireRole("STAFF");
  const { id } = await params;
  const riders = await db.user.findMany({
    where: { role: { in: ["DELIVERY", "STAFF"] } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true, role: true },
  });
  const order = await db.order.findUnique({
    where: { id },
    include: {
      items: true,
      user: { select: { email: true, name: true } },
      slot: { select: { label: true } },
      payments: { orderBy: { createdAt: "desc" } },
      history: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!order) notFound();

  const addr = order.shippingAddress as unknown as AddressInput;
  const fmt = (d: Date) => d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

  return (
    <div className="space-y-4">
      <Link href="/admin/orders" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden /> All orders
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-sans text-2xl font-semibold">{order.orderNo}</h1>
        <OrderStatusBadge status={order.status} cod={order.paymentMethod === "COD"} /><PaymentChip cod={order.paymentMethod === "COD"} />
        {order.customerType === "WHOLESALE" && <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-xs">Wholesale</span>}
        <span className="text-sm text-muted-foreground">Placed {fmt(order.createdAt)}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <section className="rounded-card border border-border bg-card p-4">
            <h2 className="font-sans font-semibold">Items</h2>
            <ul className="mt-3 divide-y divide-border text-sm">
              {order.items.map((it) => (
                <li key={it.id} className="flex justify-between gap-3 py-2">
                  <span>{it.productName} <span className="text-muted-foreground">({it.variantName}) × {it.quantity} @ {formatINR(it.unitPrice)}</span></span>
                  <span className="font-medium">{formatINR(it.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Items</dt><dd>{formatINR(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd>− {formatINR(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{formatINR(order.deliveryFee)}</dd></div>
              <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{formatINR(order.total)}</dd></div>
              <div className="text-xs text-muted-foreground">
                GST {formatINR(order.tax)} (CGST {formatINR(order.cgst)} · SGST {formatINR(order.sgst)} · IGST {formatINR(order.igst)})
                {order.invoiceNo ? ` · Invoice ${order.invoiceNo}` : ""}
              </div>
              {order.invoiceNo && (
                <a href={`/order/${order.orderNo}/invoice`} target="_blank" rel="noopener" className="inline-block pt-1 text-sm font-medium text-primary hover:underline">
                  Print tax invoice ↗
                </a>
              )}
            </dl>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-card border border-border bg-card p-4 text-sm">
              <h2 className="font-sans font-semibold">Deliver to</h2>
              <p className="mt-2 font-medium">{addr.name}</p>
              <p><a href={`tel:${addr.phone}`} className="text-primary hover:underline">{addr.phone}</a></p>
              <p className="text-muted-foreground">{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state} {addr.pincode}</p>
              <a href={directionsUrl(addr)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-medium text-primary hover:underline">
                {hasPin(addr) ? "Directions to map pin ↗" : "Directions (no pin, by address) ↗"}
              </a>
            </section>
            <section className="rounded-card border border-border bg-card p-4 text-sm">
              <h2 className="font-sans font-semibold">Delivery slot</h2>
              <p className="mt-2">{order.deliveryDate.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}</p>
              <p className="text-muted-foreground">{order.slot?.label ?? "—"}</p>
              {order.giftMessage && (
                <>
                  <h3 className="mt-3 font-medium">Gift message</h3>
                  <p className="italic text-muted-foreground">“{order.giftMessage}”</p>
                </>
              )}
            </section>
          </div>

          <section className="rounded-card border border-border bg-card p-4 text-sm">
            <h2 className="font-sans font-semibold">Customer &amp; payment</h2>
            <p className="mt-2">{order.user.name ?? "—"} · {order.user.email}</p>
            {order.gstin && <p>GSTIN: {order.gstin}</p>}
            <ul className="mt-2 space-y-1 text-muted-foreground">
              {order.payments.map((p) => (
                <li key={p.id}>
                  Razorpay {p.razorpayOrderId}{p.razorpayPaymentId ? ` / ${p.razorpayPaymentId}` : ""} — {p.status}{p.method ? ` (${p.method})` : ""} · {formatINR(p.amount)}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-card border border-border bg-card p-4">
            <h2 className="mb-3 font-sans font-semibold">Update status</h2>
            <StatusForm orderId={order.id} next={ORDER_TRANSITIONS[order.status]} />
          </section>
          {!["PENDING_PAYMENT", "EXPIRED", "FAILED", "CANCELLED", "REFUND_PENDING", "REFUNDED"].includes(order.status) && (
            <section className="rounded-card border border-border bg-card p-4">
              <h2 className="mb-3 font-sans font-semibold">Delivery person</h2>
              <AssignForm
                orderId={order.id}
                current={order.assignedToId}
                riders={riders.map((r) => ({ id: r.id, label: `${r.name ?? r.email}${r.role === "STAFF" ? " (staff)" : ""}` }))}
              />
            </section>
          )}
          {order.status === "CANCELLED" && me.role === "ADMIN" && order.payments.some((p) => p.status === "CAPTURED") && (
            <section className="rounded-card border border-destructive/40 bg-card p-4">
              <h2 className="mb-3 font-sans font-semibold">Refund</h2>
              <RefundForm orderId={order.id} paid={order.payments.find((p) => p.status === "CAPTURED")!.amount} />
            </section>
          )}
          <section className="rounded-card border border-border bg-card p-4">
            <h2 className="mb-3 font-sans font-semibold">Internal notes</h2>
            <NotesForm orderId={order.id} notes={order.notes ?? ""} />
          </section>
          <section className="rounded-card border border-border bg-card p-4">
            <h2 className="mb-3 font-sans font-semibold">History</h2>
            <ol className="space-y-2 text-sm">
              {order.history.map((h) => (
                <li key={h.id} className="border-l-2 border-primary/40 pl-3">
                  <span className="font-medium">{h.to.replaceAll("_", " ").toLowerCase()}</span>
                  <span className="block text-xs text-muted-foreground">{fmt(h.createdAt)}{h.note ? ` — ${h.note}` : ""}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
