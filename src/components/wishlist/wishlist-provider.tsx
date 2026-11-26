"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** Saved products, kept in this browser (works for guests; no account needed). Prices refresh on the product page. */
export type WishItem = { slug: string; name: string; price: number; mrp?: number; image?: string; variantId?: string; variantName?: string };

type Ctx = { items: WishItem[]; ready: boolean; has: (slug: string) => boolean; toggle: (item: WishItem) => boolean; remove: (slug: string) => void };

const KEY = "fa_wishlist_v1";
const WishlistContext = createContext<Ctx | null>(null);

function load(): WishItem[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
    return Array.isArray(v) ? v.filter((i): i is WishItem => typeof i?.slug === "string" && typeof i?.name === "string").slice(0, 100) : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(load());
    setReady(true);
    const onStorage = (e: StorageEvent) => e.key === KEY && setItems(load());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage blocked */
    }
  }, [items, ready]);

  const has = useCallback((slug: string) => items.some((i) => i.slug === slug), [items]);
  const toggle = useCallback(
    (item: WishItem) => {
      const exists = items.some((i) => i.slug === item.slug);
      setItems((prev) => (exists ? prev.filter((i) => i.slug !== item.slug) : [item, ...prev]));
      return !exists;
    },
    [items],
  );
  const remove = useCallback((slug: string) => setItems((prev) => prev.filter((i) => i.slug !== slug)), []);

  const value = useMemo(() => ({ items, ready, has, toggle, remove }), [items, ready, has, toggle, remove]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside <WishlistProvider>");
  return ctx;
}
