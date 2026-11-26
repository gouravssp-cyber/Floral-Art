"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { ProductCard, TONE_CYCLE } from "@/components/shop/product-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useWishlist } from "@/components/wishlist/wishlist-provider";

export function WishlistView() {
  const { items, ready } = useWishlist();

  if (!ready) {
    return (
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[4/6] rounded-[1.25rem]" />)}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-card border border-dashed border-border bg-card p-10 text-center">
        <Heart className="mx-auto size-10 text-muted-foreground" aria-hidden />
        <p className="mt-3 text-muted-foreground">Tap the heart on any bouquet to save it here.</p>
        <Link href="/shop/bestsellers" className="mt-5 inline-block rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-primary-hover">Browse bestsellers</Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-2 text-sm text-muted-foreground">{items.length} saved · kept on this device</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
        {items.map((p, i) => <ProductCard key={p.slug} p={p} tone={TONE_CYCLE[i % TONE_CYCLE.length]} />)}
      </div>
    </>
  );
}
