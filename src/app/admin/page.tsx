import Link from "next/link";
import { AlertTriangle, IndianRupee, ShoppingBag, Truck } from "lucide-react";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { dateOnly, nowIst } from "@/lib/time";

export const metadata = { title: "Dashboard" };

const PAID_STATES = ["PAID", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"] as const;

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requireRole("STAFF");
  const { notice } = await searchParams;
  const today = nowIst().date;
  // Start of today in IST, as a UTC instant.
  const startOfToday = new Date(`${today}T00:00:00+05:30`);

  const [ordersToday, revenueToday, toDeliverToday, needsAction, lowStock, recent] = await Promise.all([
    db.order.count({ where: { createdAt: { gte: startOfToday }, status: { in: [...PAID_STATES] } } }),
    db.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: startOfToday }, status: { in: [...PAID_STATES] } } }),
    db.order.count({ where: { deliveryDate: dateOnly(today), status: { in: ["PAID", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY"] } } }),
    db.order.count({ where: { status: "PAID" } }),
    db.productVariant.findMany({
      where: { isActive: true, product: { isActive: true } },
      select: { id: true, name: true, stock: true, reserved: true, lowStockAt: true, product: { select: { id: true, name: true } } },
    }),
    db.order.findMany({
      where: { status: { notIn: ["EXPIRED", "FAILED"] } },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { id: true, orderNo: true, status: true, total: true, createdAt: true, shippingAddress: true, paymentMethod: true },
    }),
  ]);
  const low = lowStock.filter((v) => v.stock - v.reserved <= v.lowStockAt);

  const kpis = [
    { label: "Orders today", value: String(ordersToday), icon: ShoppingBag },
    { label: "Revenue today", value: formatINR(revenueToday._sum.total ?? 0), icon: IndianRupee },
    { label: "Deliveries due today", value: String(toDeliverToday), icon: Truck },
    { label: "New orders to confirm", value: String(needsAction), icon: AlertTriangle, href: "/admin/orders?status=PAID" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-sans text-2xl font-semibold">Dashboard</h1>
      {notice === "staff-no-shopping" && (
        <p role="status" className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm">
          Staff and admin accounts can&apos;t use the shop&apos;s cart, checkout or customer account. To place a test order, sign in on the shop with a customer email.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, href }) => {
          const body = (
            <div className="rounded-card border border-border bg-card p-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                {label} <Icon className="size-4" aria-hidden />
              </div>
              <p className="mt-2 text-2xl font-semibold">{value}</p>
            </div>
          );
          return href ? <Link key={label} href={href} className="block hover:opacity-90">{body}</Link> : <div key={label}>{body}</div>;
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-card border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="font-sans font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-primary hover:underline">All orders</Link>
          </div>
          {recent.length === 0 ? (
            <p className="p-6 text-center text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((o) => {
                const name = (o.shippingAddress as { name?: string } | null)?.name ?? "—";
                return (
                  <li key={o.id}>
                    <Link href={`/admin/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-accent/50">
                      <span>
                        <span className="font-medium">{o.orderNo}</span>
                        <span className="ml-2 text-sm text-muted-foreground">{name}</span>
                      </span>
                      <span className="flex items-center gap-3">
                        <OrderStatusBadge status={o.status} cod={o.paymentMethod === "COD"} />
                        <span className="text-sm font-medium">{formatINR(o.total)}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="h-fit rounded-card border border-border bg-card">
          <h2 className="border-b border-border px-4 py-3 font-sans font-semibold">Low stock</h2>
          {low.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">All products have enough stock.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {low.slice(0, 10).map((v) => (
                <li key={v.id}>
                  <Link href={`/admin/products/${v.product.id}`} className="flex justify-between px-4 py-2.5 hover:bg-accent/50">
                    <span>{v.product.name}</span>
                    <span className="font-medium text-destructive">{Math.max(0, v.stock - v.reserved)} left</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
