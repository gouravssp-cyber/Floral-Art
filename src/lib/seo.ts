import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import type { SeoMeta } from "@prisma/client";
import { OCCASIONS, SHOP_COLLECTIONS } from "@/lib/collections";
import { db } from "@/lib/db";

/** Public pages the SEO panel can edit, grouped for the list. Keep in step with app/sitemap.ts. */
export const SEO_ROUTES: { path: string; label: string; group: "Pages" | "Shop" | "Occasions" }[] = [
  { path: "/", label: "Home", group: "Pages" },
  { path: "/about", label: "About us", group: "Pages" },
  { path: "/contact", label: "Contact", group: "Pages" },
  { path: "/wholesale", label: "Wholesale", group: "Pages" },
  { path: "/decor-events", label: "Decor & events", group: "Pages" },
  { path: "/occasions", label: "All occasions", group: "Pages" },
  { path: "/offers", label: "Offers & deals", group: "Pages" },
  { path: "/custom-order", label: "Custom order", group: "Pages" },
  { path: "/reviews", label: "Customer reviews", group: "Pages" },
  { path: "/faq", label: "FAQ", group: "Pages" },
  { path: "/track-order", label: "Track order", group: "Pages" },
  { path: "/delivery-information", label: "Delivery information", group: "Pages" },
  { path: "/refund-policy", label: "Return & refund policy", group: "Pages" },
  { path: "/terms", label: "Terms", group: "Pages" },
  { path: "/privacy", label: "Privacy policy", group: "Pages" },
  ...SHOP_COLLECTIONS.filter((c) => !["fresh-flowers", "plants"].includes(c.slug)).map((c) => ({ path: `/shop/${c.slug}`, label: c.title, group: "Shop" as const })),
  ...OCCASIONS.map((o) => ({ path: `/occasions/${o.slug}`, label: o.title, group: "Occasions" as const })),
];

export const isSeoRoute = (path: string) => SEO_ROUTES.some((r) => r.path === path);

/** Saved SEO for a fixed route (one DB read per request, shared by metadata + page). */
export const getRouteSeo = cache(async (path: string) => {
  const row = await db.routeSeo.findUnique({ where: { path }, include: { seo: true } });
  return row?.seo ?? null;
});

/** Saved overrides on top of the page's own defaults. Empty fields keep the default. */
export function applySeo(base: Metadata, seo: SeoMeta | null): Metadata {
  if (!seo) return base;
  const title = seo.metaTitle?.trim();
  const description = seo.metaDescription?.trim();
  const ogTitle = seo.ogTitle?.trim() || title;
  const ogDescription = seo.ogDescription?.trim() || description;
  return {
    ...base,
    // A custom title is used exactly as typed (no " | Floral Art" added) so editors control the full text.
    ...(title ? { title: { absolute: title } } : {}),
    ...(description ? { description } : {}),
    ...(seo.keywords?.trim() ? { keywords: seo.keywords.split(",").map((k) => k.trim()).filter(Boolean) } : {}),
    alternates: { ...base.alternates, ...(seo.canonicalUrl?.trim() ? { canonical: seo.canonicalUrl.trim() } : {}) },
    openGraph: {
      ...base.openGraph,
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(seo.ogImage?.trim() ? { images: [{ url: seo.ogImage.trim() }] } : {}),
    },
    ...(seo.noIndex || seo.noFollow ? { robots: { index: !seo.noIndex, follow: !seo.noFollow } } : {}),
  };
}

/** For pages with fixed paths: `export const generateMetadata = () => withRouteSeo("/about", defaults)`. */
export async function withRouteSeo(path: string, base: Metadata): Promise<Metadata> {
  return applySeo(base, await getRouteSeo(path));
}
