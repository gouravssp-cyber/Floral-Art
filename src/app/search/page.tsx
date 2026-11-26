import type { Metadata } from "next";
import { parseListingParams, ProductListing, type ListingParams } from "@/components/shop/product-listing";
import { auth } from "@/lib/auth";
import { listProducts } from "@/lib/catalog";
import { isStaff } from "@/lib/roles";

type Props = { searchParams: Promise<ListingParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Search: ${q.slice(0, 60)}` : "Search", robots: { index: false, follow: true } };
}

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 80) ?? "";
  const products = q ? await listProducts({ q, ...parseListingParams(sp) }) : [];

  return (
    <ProductListing
      basePath="/search"
      params={{ ...sp, q }}
      eyebrow="SEARCH"
      title={q ? `Results for “${q}”` : "Search our flowers"}
      description={q ? undefined : "Type a flower, colour or occasion in the search box above — for example roses, lily or birthday."}
      crumbs={[{ label: "Home", href: "/" }, { label: "Search" }]}
      products={products}
      staff={isStaff((await auth())?.user?.role)}
      emptyText={q ? `Nothing found for “${q}”. Try “roses”, “lily” or “bouquet”.` : "Start typing in the search box above."}
    />
  );
}
