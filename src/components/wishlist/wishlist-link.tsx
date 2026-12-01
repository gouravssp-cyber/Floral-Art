"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/wishlist-provider";

export function WishlistLink() {
  const { items, ready } = useWishlist();
  const n = ready ? items.length : 0;
  return (
    <Link href="/wishlist" className="relative flex min-h-11 min-w-11 flex-col items-center justify-center px-1 text-[11px] hover:text-primary sm:text-xs" aria-label={n ? `Wishlist, ${n} items` : "Wishlist"}>
      <Heart className="size-5" aria-hidden />
      Wishlist
      {n > 0 && (
        <span className="absolute right-0 top-0.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white">{n > 99 ? "99+" : n}</span>
      )}
    </Link>
  );
}
