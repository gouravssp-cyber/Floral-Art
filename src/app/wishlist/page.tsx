import type { Metadata } from "next";
import { WishlistView } from "./wishlist-view";

export const metadata: Metadata = { title: "My wishlist", robots: { index: false, follow: false } };

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="text-xs tracking-[0.3em] text-muted-foreground">SAVED FOR LATER</p>
      <h1 className="mt-1 text-4xl text-primary">My wishlist</h1>
      <WishlistView />
    </div>
  );
}
