"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR } from "@/lib/money";

export function CartView() {
  const { lines, ready, subtotal, count, setQuantity, remove } = useCart();

  if (!ready) {
    return (
      <div className="mt-6 space-y-3">
        <Skeleton className="h-24 w-full rounded-card" />
        <Skeleton className="h-24 w-full rounded-card" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mt-6 rounded-card border border-dashed border-border bg-card p-10 text-center">
        <ShoppingBag className="mx-auto size-10 text-muted-foreground" aria-hidden />
        <p className="mt-3 text-muted-foreground">Your cart is empty.</p>
        <Link href="/" className="mt-5 inline-block rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-primary-hover">
          Browse flowers
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-border rounded-card border border-border bg-card">
        {lines.map((l) => (
          <li key={l.variantId} className="flex gap-4 p-4">
            <Link href={`/product/${l.slug}`} className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-secondary/50 sm:size-24">
              {l.image && <Image src={l.image} alt={l.name} fill sizes="96px" className="object-cover" />}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link href={`/product/${l.slug}`} className="font-medium hover:text-primary">{l.name}</Link>
                  <p className="text-xs text-muted-foreground">{l.variantName} · {formatINR(l.unitPrice)} each</p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(l.variantId)}
                  aria-label={`Remove ${l.name}`}
                  className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <QuantityStepper size="sm" value={l.quantity} onChange={(q) => setQuantity(l.variantId, q)} label={`Quantity of ${l.name}`} />
                <span className="font-semibold">{formatINR(l.unitPrice * l.quantity)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit space-y-4 rounded-card border border-border bg-card p-5 lg:sticky lg:top-36">
        <h2 className="font-sans text-lg font-semibold">Order summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted-foreground">Items ({count})</dt><dd>{formatINR(subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd className="text-muted-foreground">At checkout</dd></div>
        </dl>
        <div className="flex justify-between border-t border-border pt-3 font-semibold">
          <span>Subtotal</span><span>{formatINR(subtotal)}</span>
        </div>
        <p className="text-xs text-muted-foreground">Prices include GST. Final total is confirmed at checkout.</p>
        <Link href="/checkout" className="block rounded-full bg-primary py-3 text-center font-medium text-primary-foreground hover:bg-primary-hover">
          Proceed to checkout
        </Link>
        <Link href="/" className="block text-center text-sm text-primary hover:underline">Continue shopping</Link>
      </aside>
    </div>
  );
}
