"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

export function CartLink() {
  const { count, ready } = useCart();
  return (
    <Link
      href="/cart"
      className="relative flex flex-col items-center text-xs hover:text-primary"
      aria-label={ready && count > 0 ? `Cart, ${count} items` : "Cart"}
    >
      <ShoppingBag className="size-5" aria-hidden />
      Cart
      {ready && count > 0 && (
        <span className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
