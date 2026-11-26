"use client";

import { useActionState } from "react";
import { Check, Circle } from "lucide-react";
import { OrderStatusBadge } from "@/components/shop/order-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { trackOrder, type TrackResult } from "./actions";

const STEPS = [
  { key: "PAID", label: "Order placed" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PREPARING", label: "Being prepared" },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackResult, FormData>(trackOrder, {});
  const o = state.order;
  const reached = new Map(o?.history.map((h) => [h.status, h]) ?? []);
  const currentIdx = o ? STEPS.findIndex((s) => s.key === o.status) : -1;
  const stopped = o && ["CANCELLED", "REFUND_PENDING", "REFUNDED"].includes(o.status);

  return (
    <div className="space-y-6">
      <form action={action} className="grid gap-4 rounded-card border border-border bg-card p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="space-y-1.5">
          <Label htmlFor="orderNo">Order number</Label>
          <Input id="orderNo" name="orderNo" required placeholder="FA-20261126-AB12CD" autoCapitalize="characters" className="h-11 uppercase" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">Recipient mobile</Label>
          <Input id="phone" name="phone" required inputMode="numeric" placeholder="10-digit number" className="h-11" />
        </div>
        <Button type="submit" disabled={pending} className="h-11 rounded-full px-6">{pending ? "Checking…" : "Track"}</Button>
        {state.error && <p role="alert" className="text-sm text-destructive sm:col-span-3">{state.error}</p>}
      </form>

      {o && (
        <section aria-live="polite" className="space-y-5 rounded-card border border-border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Order {o.orderNo}{o.recipient && ` · for ${o.recipient}`}</p>
              <p className="font-serif text-2xl text-primary">{o.deliveryDate}{o.slot ? `, ${o.slot}` : ""}</p>
            </div>
            <OrderStatusBadge status={o.status} cod={o.cod} />
          </div>
          <p className="text-sm text-muted-foreground">{o.items.join(" · ")}</p>

          {stopped ? (
            <p className="rounded-lg bg-muted px-4 py-3 text-sm">This order was cancelled. If you paid online, the refund goes back to your original payment method.</p>
          ) : (
            <ol className="space-y-0">
              {STEPS.map((s, i) => {
                const done = i <= currentIdx;
                const h = reached.get(s.key);
                return (
                  <li key={s.key} className="relative flex gap-3 pb-5 last:pb-0">
                    {i < STEPS.length - 1 && <span className={cn("absolute left-[11px] top-6 h-[calc(100%-1rem)] w-0.5", i < currentIdx ? "bg-primary" : "bg-border")} aria-hidden />}
                    <span className={cn("relative grid size-6 shrink-0 place-items-center rounded-full", done ? "bg-primary text-primary-foreground" : "border-2 border-border bg-card text-transparent")}>
                      {done ? <Check className="size-3.5" aria-hidden /> : <Circle className="size-2" aria-hidden />}
                    </span>
                    <span>
                      <span className={cn("block text-sm", done ? "font-medium" : "text-muted-foreground")}>{s.label}</span>
                      {h && <span className="block text-xs text-muted-foreground">{h.at}{h.note ? ` · ${h.note}` : ""}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
