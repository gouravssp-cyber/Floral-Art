import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import type { ProductCardData } from "@/components/shop/product-card";
import { db } from "@/lib/db";

/** Public product read model for storefront pages. Retail prices only (wholesale is applied at checkout). */
export const getProductBySlug = cache(async (slug: string) => {
  return db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" } },
      variants: {
        where: { isActive: true },
        orderBy: { priceRetail: "asc" },
        select: { id: true, name: true, priceRetail: true, stock: true, reserved: true },
      },
      seo: true,
    },
  });
});

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

const BADGES: [string, string][] = [["bestseller", "Bestseller"], ["premium", "Premium"], ["new", "New Arrival"]];

export function tagsOf(tags: unknown): string[] {
  return Array.isArray(tags) ? tags.filter((t): t is string => typeof t === "string") : [];
}

const CARD_INCLUDE = {
  images: { orderBy: { sortOrder: "asc" }, take: 1 },
  variants: { where: { isActive: true }, orderBy: { priceRetail: "asc" }, take: 1 },
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductInclude;
type CardRow = Prisma.ProductGetPayload<{ include: typeof CARD_INCLUDE }>;

/** "Per stem" → "stem", "Bunch of 10 stems" → "bunch of 10 stems"; "Standard" etc. → no unit. */
function unitOf(name: string) {
  const n = name.toLowerCase();
  if (n.startsWith("per ")) return n.slice(4);
  return /\b(stem|stems|bunch)\b/.test(n) ? n : undefined;
}

/** Short, honest tagline from real product data (no invented ratings). */
function taglineOf(p: CardRow, tags: string[]) {
  const bits = [p.category.slug === "fresh-flowers" ? "Fresh stems" : p.category.name.replace(/s$/, ""), tags.includes("same-day") ? "Same-day delivery" : "Hand-made"];
  if (tags.includes("premium")) bits.push("Premium");
  return bits;
}

function toCard(p: CardRow): ProductCardData {
  const tags = tagsOf(p.tags);
  const v = p.variants[0];
  const sentence = p.description?.split(/(?<=[.!?—])\s/)[0]?.replace(/[—-]\s*$/, "").trim();
  return {
    slug: p.slug,
    name: p.name,
    price: v.priceRetail,
    mrp: v.mrp ?? undefined,
    unit: unitOf(v.name),
    variantId: v.id,
    variantName: v.name,
    image: p.images[0]?.url,
    imageAlt: p.images[0]?.alt ?? p.name,
    sameDay: tags.includes("same-day"),
    badge: v.mrp && v.mrp > v.priceRetail ? "Sale" : BADGES.find(([t]) => tags.includes(t))?.[1],
    tagline: taglineOf(p, tags),
    blurb: sentence && sentence.length <= 120 ? sentence : undefined,
  };
}

type CardFilter = { tag?: string; categorySlug?: string; take?: number };

/** Product cards for storefront sections. Small catalogue, so tag filtering happens in memory. */
export async function getProductCards({ tag, categorySlug, take = 12 }: CardFilter = {}): Promise<ProductCardData[]> {
  const rows = await db.product.findMany({
    where: { isActive: true, ...(categorySlug ? { category: { slug: categorySlug } } : {}) },
    orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "asc" }],
    include: CARD_INCLUDE,
  });
  return rows
    .filter((p) => p.variants.length > 0 && (!tag || tagsOf(p.tags).includes(tag)))
    .slice(0, take)
    .map(toCard);
}

export const SORTS = {
  featured: "Recommended",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  newest: "Newest",
} as const;
export type SortKey = keyof typeof SORTS;

export const PRICE_BANDS = {
  "under-1000": { label: "Under ₹1,000", min: 0, max: 99_999 },
  "1000-2000": { label: "₹1,000 – ₹2,000", min: 100_000, max: 200_000 },
  "2000-4000": { label: "₹2,000 – ₹4,000", min: 200_001, max: 400_000 },
  "over-4000": { label: "Above ₹4,000", min: 400_001, max: Number.MAX_SAFE_INTEGER },
} as const;
export type PriceBand = keyof typeof PRICE_BANDS;

type ListFilter = {
  categorySlug?: string;
  tag?: string;
  q?: string;
  sort?: SortKey;
  price?: PriceBand;
  sameDayOnly?: boolean;
  newestFirst?: boolean;
};

/** Listing pages (categories, collections, occasions, search). Retail prices; small catalogue, filtered in memory. */
export async function listProducts(f: ListFilter): Promise<ProductCardData[]> {
  const q = f.q?.trim();
  const rows = await db.product.findMany({
    where: {
      isActive: true,
      ...(f.categorySlug ? { category: { slug: f.categorySlug } } : {}),
      ...(q ? { OR: [{ name: { contains: q } }, { description: { contains: q } }, { category: { name: { contains: q } } }] } : {}),
    },
    orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "asc" }],
    include: CARD_INCLUDE,
  });

  const band = f.price ? PRICE_BANDS[f.price] : undefined;
  let list = rows.filter((p) => {
    if (p.variants.length === 0) return false;
    const tags = tagsOf(p.tags);
    if (f.tag && !tags.includes(f.tag)) return false;
    if (f.sameDayOnly && !tags.includes("same-day")) return false;
    const price = p.variants[0].priceRetail;
    return !band || (price >= band.min && price <= band.max);
  });

  const sort = f.sort ?? (f.newestFirst ? "newest" : "featured");
  if (sort === "price-asc") list = list.sort((a, b) => a.variants[0].priceRetail - b.variants[0].priceRetail);
  else if (sort === "price-desc") list = list.sort((a, b) => b.variants[0].priceRetail - a.variants[0].priceRetail);
  else if (sort === "newest") list = list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  else list = list.sort((a, b) => Number(tagsOf(b.tags).includes("bestseller")) - Number(tagsOf(a.tags).includes("bestseller")));

  return list.map(toCard);
}

export async function getRelatedProducts(categoryId: string, excludeId: string, take = 4): Promise<ProductCardData[]> {
  const rows = await db.product.findMany({
    where: { categoryId, isActive: true, id: { not: excludeId } },
    take: take + 2,
    orderBy: { createdAt: "asc" },
    include: CARD_INCLUDE,
  });
  return rows.filter((p) => p.variants.length > 0).slice(0, take).map(toCard);
}
