import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight, Package } from "lucide-react";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { requireUser } from "@/lib/authz";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { isStaff, staffHome } from "@/lib/roles";

export const metadata: Metadata = { title: "My orders", robots: { index: false, follow: false } };

export default async function MyOrdersPage() {
  const user = await requireUser();
  if (isStaff(user.role)) redirect(staffHome(user.role));

  const orders = await db.order.findMany({
    where: { userId: user.id, status: { notIn: ["EXPIRED", "FAILED"] } },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      items: { select: { productName: true, quantity: true, variant: { select: { product: { select: { images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } } } } } } } },
      slot: { select: { label: true } },
    },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted-foreground">
        <Link href="/account" className="hover:text-primary">My account</Link> <span aria-hidden>›</span> <span className="text-foreground">My orders</span>
      </nav>
      <h1 className="text-4xl text-primary">My orders</h1>
      {orders.length === 0 ? (
        <div className="mt-6 rounded-card border border-dashed border-border bg-card p-10 text-center">
          <Package className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-muted-foreground">No orders yet.</p>
          <Link href="/" className="mt-4 inline-block rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">Start shopping</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => {
            const img = o.items[0]?.variant.product.images[0]?.url;
            return (
              <li key={o.id}>
                <Link href={`/order/${o.orderNo}`} className="flex items-center gap-4 rounded-card border border-border bg-card p-4 transition hover:border-primary">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {img && <Image src={img} alt="" fill sizes="64px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{o.orderNo}</span>
                      <OrderStatusBadge status={o.status} cod={o.paymentMethod === "COD"} />
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-muted-foreground">{o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}</span>
                    <span className="block text-xs text-muted-foreground">
                      Delivery {o.deliveryDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
                      {o.slot ? `, ${o.slot.label}` : ""}
                    </span>
                  </span>
                  <span className="text-right font-semibold">{formatINR(o.total)}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
