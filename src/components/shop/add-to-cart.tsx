"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingBag, Zap } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { PriceTag } from "@/components/shop/price-tag";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Variant = { id: string; name: string; priceRetail: number; available: number };

/** "Per stem" → "stem", "Bunch of 10 stems" → "bunch of 10 stems"; other names (e.g. "Standard") show no unit. */
function unitLabel(name: string): string | undefined {
  const n = name.toLowerCase();
  if (n.startsWith("per ")) return n.slice(4);
  return /\b(stem|stems|bunch)\b/.test(n) ? n : undefined;
}
type Props = { slug: string; name: string; image?: string; variants: Variant[]; staff?: boolean };

export function AddToCart({ slug, name, image, variants, staff = false }: Props) {
  const router = useRouter();
  const { add, lines, ready, setQuantity } = useCart();
  const [variantId, setVariantId] = useState(variants[0]?.id);
  const [qty, setQty] = useState(1);
  const variant = variants.find((v) => v.id === variantId) ?? variants[0];
  const soldOut = !variant || variant.available <= 0;
  // Already in the cart → show and edit the cart quantity directly instead of adding again.
  const inCart = ready && variant ? (lines.find((l) => l.variantId === variant.id)?.quantity ?? 0) : 0;
  const maxQty = Math.max(1, Math.min(500, variant?.available ?? 1));

  function addToCart(goTo?: string) {
    if (!variant) return;
    add({ variantId: variant.id, slug, name, variantName: variant.name, image, unitPrice: variant.priceRetail }, qty);
    if (goTo) router.push(goTo);
    else toast.success(`${name} added to cart`, { action: { label: "View cart", onClick: () => router.push("/cart") } });
  }

  return (
    <div className="space-y-5">
      {variant && <PriceTag price={variant.priceRetail} unit={unitLabel(variant.name)} size="lg" />}
      <p className="-mt-3 text-xs text-muted-foreground">Inclusive of all taxes</p>

      {variants.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Choose size</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariantId(v.id)}
                aria-pressed={v.id === variant?.id}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm",
                  v.id === variant?.id ? "border-primary bg-accent font-medium" : "border-border hover:border-primary",
                )}
              >
                {v.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <span className="text-sm font-medium">{inCart ? "In your cart" : "Quantity"}</span>
        {inCart ? (
          <>
            <QuantityStepper value={inCart} onChange={(n) => setQuantity(variant!.id, n)} min={0} max={maxQty} label="Quantity in cart" />
            <button type="button" onClick={() => setQuantity(variant!.id, 0)} className="text-sm text-muted-foreground underline-offset-4 hover:text-destructive hover:underline">Remove</button>
          </>
        ) : (
          <QuantityStepper value={qty} onChange={setQty} max={maxQty} />
        )}
      </div>

      {staff ? (
        <p className="rounded-lg border border-gold/40 bg-gold/10 px-4 py-3 text-sm">
          You&apos;re signed in as staff. Admin accounts can&apos;t place orders — use a customer account to shop.
        </p>
      ) : soldOut ? (
        <p className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">Currently unavailable — check back tomorrow for fresh stock.</p>
      ) : (
        <div className="sticky bottom-0 z-10 -mx-4 flex gap-3 border-t border-border bg-background/95 px-4 py-3 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
          {inCart ? (
            <Button type="button" variant="outline" className="h-12 flex-1 rounded-full text-base" onClick={() => router.push("/cart")}>
              <ShoppingBag className="mr-2 size-4" aria-hidden /> View cart ({inCart})
            </Button>
          ) : (
            <Button type="button" variant="outline" className="h-12 flex-1 rounded-full text-base" onClick={() => addToCart()}>
              <ShoppingBag className="mr-2 size-4" aria-hidden /> Add to cart
            </Button>
          )}
          <Button type="button" className="h-12 flex-1 rounded-full text-base" onClick={() => (inCart ? router.push("/checkout") : addToCart("/checkout"))}>
            <Zap className="mr-2 size-4" aria-hidden /> Buy now
          </Button>
        </div>
      )}
    </div>
  );
}
