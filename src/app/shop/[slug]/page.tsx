import { applySeo, getRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { isFiltered, parseListingParams, ProductListing, type ListingParams } from "@/components/shop/product-listing";
import { auth } from "@/lib/auth";
import { listProducts } from "@/lib/catalog";
import { isStaff } from "@/lib/roles";
import { findShopCollection } from "@/lib/collections";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ListingParams> };

/** Links kept for old/alternative URLs. */
const REDIRECTS: Record<string, string> = { occasions: "/occasions", combos: "/shop/bouquets" };

const RELATED = [
  { label: "All bouquets", href: "/shop/bouquets" },
  { label: "Arrangements", href: "/shop/arrangements" },
  { label: "Same day", href: "/shop/same-day" },
  { label: "Roses", href: "/shop/roses" },
  { label: "Lilies", href: "/shop/lilies" },
  { label: "Premium", href: "/shop/premium" },
  { label: "Fresh stems", href: "/shop/flowers" },
  { label: "Lucky bamboo", href: "/shop/lucky-bamboo" },
];

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = findShopCollection(slug);
  if (!c) return {};
  const base: Metadata = {
    title: `${c.title} — Online Delivery in Delhi NCR`,
    description: c.description.slice(0, 160),
    alternates: { canonical: `/shop/${c.slug}` },
  };
  const meta = applySeo(base, await getRouteSeo(`/shop/${c.slug}`));
  // Filtered/sorted listings are never indexed, whatever the SEO panel says.
  return isFiltered(await searchParams) ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export const dynamic = "force-dynamic";

export default async function ShopCollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (REDIRECTS[slug]) permanentRedirect(REDIRECTS[slug]);
  const c = findShopCollection(slug);
  if (!c) notFound();

  const sp = await searchParams;
  const products = await listProducts({ categorySlug: c.categorySlug, tag: c.tag, newestFirst: c.newestFirst, ...parseListingParams(sp) });

  return (
    <ProductListing
      basePath={`/shop/${c.slug}`}
      params={sp}
      eyebrow="SHOP"
      title={c.heading ?? c.title}
      description={c.description}
      crumbs={[{ label: "Home", href: "/" }, { label: c.heading ?? c.title }]}
      products={products}
      staff={isStaff((await auth())?.user?.role)}
      hideSameDay={c.slug === "same-day"}
      related={RELATED}
    />
  );
}
