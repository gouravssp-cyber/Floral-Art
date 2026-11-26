"use client";

import { useRouter } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

type Props = {
  item: { variantId: string; slug: string; name: string; variantName: string; image?: string; unitPrice: number };
  variant?: "solid" | "outline" | "light" | "gold";
  className?: string;
  compact?: boolean;
};

const STYLES = {
  solid: "bg-primary text-primary-foreground hover:bg-primary-hover",
  outline: "border border-primary/60 text-primary hover:bg-primary hover:text-primary-foreground",
  light: "bg-white text-ink hover:bg-white/90",
  gold: "bg-gold text-ink hover:bg-gold/90",
};

/** One-tap add to cart from a product card (first size). */
export function CardAddButton({ item, variant = "solid", className, compact }: Props) {
  const { add } = useCart();
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        add(item, 1);
        toast.success(`${item.name} added to cart`, { action: { label: "View cart", onClick: () => router.push("/cart") } });
      }}
      // Starts with the visible text so voice-control users can say "Add to cart".
      aria-label={`Add to cart: ${item.name}`}
      className={cn(
        "relative z-10 inline-flex items-center justify-center gap-2 rounded-full font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2",
        compact ? "h-9 px-4 text-xs" : "h-10 px-5 text-sm",
        STYLES[variant],
        className,
      )}
    >
      <ShoppingBag className="size-4" aria-hidden />
      Add to cart
    </button>
  );
}
