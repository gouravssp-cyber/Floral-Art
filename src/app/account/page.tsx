import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, Package } from "lucide-react";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/authz";
import { signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { redirect } from "next/navigation";
import { isStaff, staffHome } from "@/lib/roles";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/" });
}

export default async function AccountPage() {
  const user = await requireUser(); // middleware also guards /account
  if (isStaff(user.role)) redirect(staffHome(user.role)); // staff have no shopper account
  const orders = await db.order.findMany({
    where: { userId: user.id, status: { notIn: ["EXPIRED", "FAILED"] } },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { id: true, orderNo: true, status: true, total: true, deliveryDate: true, paymentMethod: true },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.3em] text-muted-foreground">MY ACCOUNT</p>
          <h1 className="mt-1 text-4xl text-primary">Hello{user.name ? `, ${user.name.split(" ")[0]}` : ""}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
        </div>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" className="rounded-full">
            <LogOut className="mr-2 size-4" aria-hidden /> Sign out
          </Button>
        </form>
      </div>

      <nav aria-label="Account" className="mt-8 grid grid-cols-3 gap-3 text-center text-sm">
        {[
          { href: "/account/orders", label: "My orders" },
          { href: "/wishlist", label: "Wishlist" },
          { href: "/track-order", label: "Track an order" },
        ].map((l) => (
          <Link key={l.href} href={l.href} className="rounded-card border border-border bg-card px-3 py-4 font-medium hover:border-primary">{l.label}</Link>
        ))}
      </nav>

      <section className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl">Recent orders</h2>
          {orders.length > 0 && <Link href="/account/orders" className="text-sm text-primary hover:underline">View all</Link>}
        </div>
        {orders.length === 0 ? (
          <div className="mt-4 rounded-card border border-dashed border-border bg-card p-8 text-center">
            <Package className="mx-auto size-8 text-muted-foreground" aria-hidden />
            <p className="mt-3 text-sm text-muted-foreground">You haven&apos;t placed any orders yet.</p>
            <Link href="/" className="mt-4 inline-block rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-primary-hover">
              Start shopping
            </Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-border rounded-card border border-border bg-card">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <Link href={`/order/${o.orderNo}`} className="font-medium text-primary hover:underline">{o.orderNo}</Link>
                  <p className="text-xs text-muted-foreground">
                    Delivery {o.deliveryDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={o.status} cod={o.paymentMethod === "COD"} />
                  <span className="font-medium">{formatINR(o.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
