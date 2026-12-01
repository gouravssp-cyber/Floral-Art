"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

export function CartLink() {
  const { count, ready } = useCart();
  return (
    <Link
      href="/cart"
      className="relative flex min-h-11 min-w-11 flex-col items-center justify-center px-1 text-[11px] hover:text-primary sm:text-xs"
      aria-label={ready && count > 0 ? `Cart, ${count} items` : "Cart"}
    >
      <ShoppingBag className="size-5" aria-hidden />
      Cart
      {ready && count > 0 && (
        <span className="absolute right-0 top-0.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
