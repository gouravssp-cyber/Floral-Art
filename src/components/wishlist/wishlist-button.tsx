"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useWishlist, type WishItem } from "@/components/wishlist/wishlist-provider";
import { cn } from "@/lib/utils";

export function WishlistButton({ item, className, withLabel = false }: { item: WishItem; className?: string; withLabel?: boolean }) {
  const { has, toggle, ready } = useWishlist();
  const saved = ready && has(item.slug);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        const added = toggle(item);
        toast.success(added ? `Saved ${item.name} to your wishlist` : "Removed from wishlist");
      }}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      className={cn(
        withLabel
          ? "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-medium hover:border-primary"
          : "relative z-10 grid size-9 place-items-center rounded-full bg-white/90 text-ink shadow-sm backdrop-blur transition hover:scale-105",
        className,
      )}
    >
      <Heart className={cn("size-[18px] transition", saved ? "fill-destructive text-destructive" : "")} aria-hidden />
      {withLabel && (saved ? "Saved" : "Save to wishlist")}
    </button>
  );
}
