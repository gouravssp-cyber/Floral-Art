"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/wishlist-provider";

export function WishlistLink() {
  const { items, ready } = useWishlist();
  const n = ready ? items.length : 0;
  return (
    <Link href="/wishlist" className="relative hidden flex-col items-center text-xs hover:text-primary sm:flex" aria-label={n ? `Wishlist, ${n} items` : "Wishlist"}>
      <Heart className="size-5" aria-hidden />
      Wishlist
      {n > 0 && (
        <span className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white">{n > 99 ? "99+" : n}</span>
      )}
    </Link>
  );
}
