import Link from "next/link";
import type { OrderStatus, Prisma } from "@prisma/client";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata = { title: "Orders" };

const TABS: { label: string; status?: OrderStatus[] }[] = [
  { label: "All" },
  { label: "New", status: ["PAID"] },
  { label: "Confirmed", status: ["CONFIRMED"] },
  { label: "Preparing", status: ["PREPARING"] },
  { label: "Out for delivery", status: ["OUT_FOR_DELIVERY"] },
  { label: "Delivered", status: ["DELIVERED"] },
  { label: "Awaiting payment", status: ["PENDING_PAYMENT"] },
  { label: "Cancelled / refunds", status: ["CANCELLED", "REFUND_PENDING", "REFUNDED"] },
];

type Props = { searchParams: Promise<{ status?: string; q?: string; page?: string }> };
const PAGE_SIZE = 25;

export default async function AdminOrders({ searchParams }: Props) {
  await requireRole("STAFF");
  const { status, q, page } = await searchParams;
  const tab = TABS.find((t) => t.status?.join(",") === status) ?? TABS[0];
  const pageNo = Math.max(1, Number(page) || 1);

  const where: Prisma.OrderWhereInput = {
    ...(tab.status ? { status: { in: tab.status } } : { status: { notIn: ["EXPIRED", "FAILED"] } }),
    ...(q ? { OR: [{ orderNo: { contains: q.trim() } }, { user: { email: { contains: q.trim() } } }] } : {}),
  };

  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (pageNo - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, orderNo: true, status: true, total: true, createdAt: true, deliveryDate: true, shippingAddress: true, customerType: true, paymentMethod: true,
        slot: { select: { label: true } },
        _count: { select: { items: true } },
      },
    }),
    db.order.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { status, q, ...extra };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `?${s}` : "";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-sans text-2xl font-semibold">Orders</h1>
        <form className="flex gap-2" action="/admin/orders">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="q" className="sr-only">Search orders</label>
          <input id="q" name="q" defaultValue={q} placeholder="Order no. or customer email" className="h-9 w-64 rounded-lg border border-input bg-card px-3 text-sm" />
          <button className="h-9 rounded-lg bg-primary px-4 text-sm text-primary-foreground">Search</button>
        </form>
      </div>

      <nav aria-label="Order status" className="flex gap-1 overflow-x-auto no-scrollbar">
        {TABS.map((t) => {
          const value = t.status?.join(",");
          const active = t === tab;
          return (
            <Link
              key={t.label}
              href={`/admin/orders${qs({ status: value, page: undefined })}`}
              className={cn("shrink-0 rounded-full border px-3 py-1.5 text-sm", active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary")}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        {orders.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No orders found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => {
                const addr = o.shippingAddress as { name?: string; pincode?: string } | null;
                return (
                  <TableRow key={o.id}>
                    <TableCell>
                      <Link href={`/admin/orders/${o.id}`} className="font-medium text-primary hover:underline">{o.orderNo}</Link>
                      <div className="text-xs text-muted-foreground">
                        {o.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}
                        {" · "}{o._count.items} item{o._count.items === 1 ? "" : "s"}{o.customerType === "WHOLESALE" ? " · Wholesale" : ""}
                      </div>
                    </TableCell>
                    <TableCell>
                      {addr?.name ?? "—"}
                      <div className="text-xs text-muted-foreground">{addr?.pincode}</div>
                    </TableCell>
                    <TableCell>
                      {o.deliveryDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}
                      <div className="text-xs text-muted-foreground">{o.slot?.label}</div>
                    </TableCell>
                    <TableCell><OrderStatusBadge status={o.status} cod={o.paymentMethod === "COD"} /></TableCell>
                    <TableCell className="text-right font-medium">{formatINR(o.total)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{total} orders · page {pageNo} of {pages}</span>
          <div className="flex gap-2">
            {pageNo > 1 && <Link href={`/admin/orders${qs({ page: String(pageNo - 1) })}`} className="rounded-lg border border-border bg-card px-3 py-1.5">Previous</Link>}
            {pageNo < pages && <Link href={`/admin/orders${qs({ page: String(pageNo + 1) })}`} className="rounded-lg border border-border bg-card px-3 py-1.5">Next</Link>}
          </div>
        </div>
      )}
    </div>
  );
}
