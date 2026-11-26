import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { OCCASIONS, SHOP_COLLECTIONS } from "@/lib/collections";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Built on request so new products appear without a redeploy.
export const dynamic = "force-dynamic";

/** Every public, indexable page. Add new public routes here (see CLAUDE.md SEO rule). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } });
  // Alias collections ("fresh-flowers" = "flowers", "plants" = "lucky-bamboo") are left out to avoid duplicates.
  const collections = SHOP_COLLECTIONS.filter((c) => !["fresh-flowers", "plants"].includes(c.slug));

  const staticPages = ["", "/occasions", "/wholesale", "/decor-events", "/about", "/contact", "/delivery-information", "/refund-policy", "/terms", "/privacy", "/faq", "/offers", "/custom-order", "/reviews", "/track-order"];
  return [
    ...staticPages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...collections.map((c) => ({ url: `${siteUrl}/shop/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...OCCASIONS.map((o) => ({ url: `${siteUrl}/occasions/${o.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: `${siteUrl}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
