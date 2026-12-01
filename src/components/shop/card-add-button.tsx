"use client";

import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";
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

/** Stepper colours once the item is in the cart (always filled, so the count reads clearly). */
const IN_CART = {
  solid: "bg-primary text-primary-foreground",
  outline: "bg-primary text-primary-foreground",
  light: "bg-white text-ink",
  gold: "bg-gold text-ink",
};

/**
 * One-tap add to cart from a product card (first size). Once added it turns into a − qty + stepper,
 * so shoppers can see what's already in their cart; − at 1 removes it.
 */
export function CardAddButton({ item, variant = "solid", className, compact }: Props) {
  const { add, lines, ready, setQuantity } = useCart();
  const router = useRouter();
  const qty = ready ? (lines.find((l) => l.variantId === item.variantId)?.quantity ?? 0) : 0;
  const size = compact ? "h-9 text-xs" : "h-10 text-sm";
  const stop = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  if (qty > 0) {
    return (
      <div
        role="group"
        aria-label={`${item.name} in cart`}
        className={cn("relative z-10 inline-flex items-center justify-between rounded-full font-medium", size, IN_CART[variant], className)}
      >
        <button
          type="button"
          onClick={(e) => {
            stop(e);
            setQuantity(item.variantId, qty - 1);
            if (qty === 1) toast(`${item.name} removed from cart`);
          }}
          aria-label={qty === 1 ? `Remove ${item.name} from cart` : `One less ${item.name}`}
          className="grid h-full w-10 shrink-0 place-items-center rounded-l-full hover:bg-black/10 focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <span aria-live="polite" className="whitespace-nowrap tabular-nums">{qty}<span className="sr-only sm:not-sr-only"> in cart</span></span>
        <button
          type="button"
          onClick={(e) => {
            stop(e);
            setQuantity(item.variantId, qty + 1);
          }}
          aria-label={`One more ${item.name}`}
          className="grid h-full w-10 shrink-0 place-items-center rounded-r-full hover:bg-black/10 focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        stop(e);
        add(item, 1);
        toast.success(`${item.name} added to cart`, { action: { label: "View cart", onClick: () => router.push("/cart") } });
      }}
      // Starts with the visible text so voice-control users can say "Add to cart".
      aria-label={`Add to cart: ${item.name}`}
      className={cn(
        "relative z-10 inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 sm:gap-2",
        compact ? "h-9 px-3 text-xs" : "h-10 px-3 text-sm sm:px-5",
        STYLES[variant],
        className,
      )}
    >
      <ShoppingBag className="size-4" aria-hidden />
      Add to cart
    </button>
  );
}
