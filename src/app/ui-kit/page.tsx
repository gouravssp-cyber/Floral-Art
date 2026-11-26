"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DeliveryDatePicker } from "@/components/shop/delivery-date-picker";
import { OrderStatusBadge, type OrderStatusValue } from "@/components/shop/order-status-badge";
import { PriceTag } from "@/components/shop/price-tag";
import { ProductCard } from "@/components/shop/product-card";
import { DEMO_PRODUCTS, DEMO_SLOTS } from "@/lib/demo-products";

const STATUSES: OrderStatusValue[] = [
  "PENDING_PAYMENT", "PAID", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY",
  "DELIVERED", "CANCELLED", "REFUND_PENDING", "REFUNDED", "EXPIRED", "FAILED",
];

/** Internal component preview (noindex via robots once SEO is set up). Remove or protect before launch. */
export default function UiKitPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
      <h1 className="text-4xl">Floral Art UI kit</h1>

      <section className="space-y-3">
        <h2 className="text-2xl">Buttons</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Add to cart</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Cancel order</Button>
          <Button variant="outline" onClick={() => toast.success("Added to cart")}>Show toast</Button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Price tag</h2>
        <PriceTag price={45000} mrp={60000} unit="bunch" size="lg" />
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Order status badges</h2>
        <div className="flex flex-wrap gap-2">
          {STATUSES.map((s) => <OrderStatusBadge key={s} status={s} />)}
        </div>
      </section>

      <section className="max-w-sm space-y-3">
        <h2 className="text-2xl">Delivery date &amp; slot</h2>
        <DeliveryDatePicker slots={DEMO_SLOTS} onChange={(v) => v && toast(`Slot: ${v.slotId}`)} />
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Product cards</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DEMO_PRODUCTS.slice(0, 4).map((p) => <ProductCard key={p.slug} p={p} />)}
        </div>
      </section>
    </div>
  );
}
