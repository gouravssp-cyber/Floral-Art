import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, LogOut, MapPin, MessageSquareText, Navigation, Phone } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { directionsUrl, hasPin } from "@/lib/maps";
import { formatINR } from "@/lib/money";
import { addDays, dateOnly, nowIst } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { AddressInput } from "@/lib/validators/checkout";
import { RiderActions } from "./rider-actions";

export const metadata: Metadata = { title: "Deliveries", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/admin-login" });
}

type Props = { searchParams: Promise<{ day?: string }> };

export default async function DeliveryPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user) redirect("/admin-login?callbackUrl=%2Fdelivery");
  const me = session.user;
  if (!["ADMIN", "STAFF", "DELIVERY"].includes(me.role)) redirect("/");

  const { day } = await searchParams;
  const today = nowIst().date;
  const date = day === "tomorrow" ? addDays(today, 1) : today;

  const where: Prisma.OrderWhereInput = {
    deliveryDate: dateOnly(date),
    status: { in: ["PAID", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"] },
    ...(me.role === "DELIVERY" ? { assignedToId: me.id } : {}),
  };
  const orders = await db.order.findMany({
    where,
    orderBy: [{ slot: { startTime: "asc" } }, { createdAt: "asc" }],
    include: { slot: { select: { label: true } }, items: { select: { productName: true, quantity: true } }, assignedTo: { select: { name: true, email: true } } },
  });
  const pending = orders.filter((o) => o.status !== "DELIVERED").length;

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-card px-4 py-2.5">
        <Image src="/brand/logo.jpg" alt="Floral Art" width={110} height={42} className="h-8 w-auto" />
        <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium">Deliveries</span>
        <div className="ml-auto flex items-center gap-1">
          {me.role !== "DELIVERY" && (
            <Link href="/admin" className="grid size-9 place-items-center rounded-lg hover:bg-accent" aria-label="Back to admin"><LayoutDashboard className="size-5" /></Link>
          )}
          <form action={signOutAction}>
            <button type="submit" className="grid size-9 place-items-center rounded-lg hover:bg-accent" aria-label="Sign out"><LogOut className="size-5" /></button>
          </form>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-4 p-4">
        <div>
          <p className="text-sm text-muted-foreground">Hi {me.name ?? me.email}</p>
          <h1 className="font-sans text-2xl font-semibold">{pending} {pending === 1 ? "delivery" : "deliveries"} to do</h1>
          <p className="text-xs text-muted-foreground">{me.role === "DELIVERY" ? "Showing deliveries assigned to you." : "Showing all deliveries (staff view)."}</p>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-full bg-card p-1 text-sm">
          {[["", "Today"], ["tomorrow", "Tomorrow"]].map(([v, l]) => (
            <Link key={l} href={v ? `/delivery?day=${v}` : "/delivery"} className={cn("rounded-full py-2 text-center", (day ?? "") === v ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              {l}
            </Link>
          ))}
        </div>

        {orders.length === 0 ? (
          <p className="rounded-card border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">No deliveries for this day.</p>
        ) : (
          <ul className="space-y-3">
            {orders.map((o) => {
              const a = o.shippingAddress as unknown as AddressInput;
              const full = `${a.line1}${a.line2 ? `, ${a.line2}` : ""}, ${a.city} ${a.pincode}`;
              return (
                <li key={o.id} className={cn("space-y-3 rounded-card border bg-card p-4", o.status === "DELIVERED" ? "border-border opacity-70" : "border-primary/30")}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{o.slot?.label ?? "Any time"}</p>
                      <p className="text-xs text-muted-foreground">{o.orderNo}{me.role !== "DELIVERY" && ` · ${o.assignedTo ? (o.assignedTo.name ?? o.assignedTo.email) : "unassigned"}`}</p>
                    </div>
                    <OrderStatusBadge status={o.status} cod={o.paymentMethod === "COD"} />
                  </div>
                  <div>
                    <p className="font-medium">{a.name}</p>
                    <p className="text-sm text-muted-foreground">{full}</p>
                    <p className={cn("mt-1 inline-flex items-center gap-1 text-xs", hasPin(a) ? "text-success" : "text-muted-foreground")}>
                      <MapPin className="size-3" aria-hidden /> {hasPin(a) ? "Exact drop point pinned by customer" : "No map pin — navigating by address"}
                    </p>
                  </div>
                  <p className="text-sm">{o.items.map((i) => `${i.productName} × ${i.quantity}`).join(", ")}</p>
                  {o.paymentMethod === "COD" && o.status !== "DELIVERED" && (
                    <p className="rounded-lg border border-gold/50 bg-gold/15 px-3 py-2 text-sm font-semibold">Collect {formatINR(o.total)} cash</p>
                  )}
                  {o.giftMessage && (
                    <p className="flex gap-2 rounded-lg bg-muted p-2 text-sm italic"><MessageSquareText className="mt-0.5 size-4 shrink-0" aria-hidden />“{o.giftMessage}”</p>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <a href={`tel:+91${a.phone}`} className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border text-sm font-medium"><Phone className="size-4" aria-hidden /> Call</a>
                    {/* Opens Google Maps turn-by-turn to the customer's pin (or the address if no pin). */}
                    <a href={directionsUrl(a)} target="_blank" rel="noopener noreferrer" className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground hover:bg-primary-hover">
                      <Navigation className="size-4" aria-hidden /> Navigate
                    </a>
                  </div>
                  <RiderActions orderId={o.id} status={o.status} />
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
