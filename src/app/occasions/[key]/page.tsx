import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isFiltered, parseListingParams, ProductListing, type ListingParams } from "@/components/shop/product-listing";
import { auth } from "@/lib/auth";
import { listProducts } from "@/lib/catalog";
import { isStaff } from "@/lib/roles";
import { findOccasion, OCCASIONS } from "@/lib/collections";

type Props = { params: Promise<{ key: string }>; searchParams: Promise<ListingParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { key } = await params;
  const o = findOccasion(key);
  if (!o) return {};
  return {
    title: `${o.title} — Same-Day Delivery in Delhi NCR`,
    description: o.description.slice(0, 160),
    alternates: { canonical: `/occasions/${o.slug}` },
    robots: isFiltered(await searchParams) ? { index: false, follow: true } : undefined,
  };
}

export const dynamic = "force-dynamic";

export default async function OccasionPage({ params, searchParams }: Props) {
  const { key } = await params;
  const o = findOccasion(key);
  if (!o) notFound();
  const sp = await searchParams;
  const products = await listProducts({ tag: o.tag, ...parseListingParams(sp) });

  return (
    <ProductListing
      basePath={`/occasions/${o.slug}`}
      params={sp}
      eyebrow="SHOP BY OCCASION"
      title={o.heading ?? o.title}
      description={o.description}
      crumbs={[{ label: "Home", href: "/" }, { label: "Occasions", href: "/occasions" }, { label: o.heading ?? o.title }]}
      products={products}
      staff={isStaff((await auth())?.user?.role)}
      related={OCCASIONS.map((x) => ({ label: x.heading ?? x.title, href: `/occasions/${x.slug}` }))}
    />
  );
}
