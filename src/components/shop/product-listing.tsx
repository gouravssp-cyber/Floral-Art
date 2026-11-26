import Link from "next/link";
import { ChevronRight, SearchX } from "lucide-react";
import { ProductCard, TONE_CYCLE, type ProductCardData } from "@/components/shop/product-card";
import { PRICE_BANDS, SORTS, type PriceBand, type SortKey } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export type ListingParams = { sort?: string; price?: string; sameday?: string; q?: string };

export function parseListingParams(p: ListingParams) {
  return {
    sort: (p.sort && p.sort in SORTS ? p.sort : undefined) as SortKey | undefined,
    price: (p.price && p.price in PRICE_BANDS ? p.price : undefined) as PriceBand | undefined,
    sameDayOnly: p.sameday === "1",
  };
}

/** Filtered/sorted variants of a listing shouldn't be indexed separately. */
export function isFiltered(p: ListingParams) {
  return Boolean(p.sort || p.price || p.sameday);
}

type Crumb = { label: string; href?: string };

type Props = {
  basePath: string;
  params: ListingParams;
  eyebrow?: string;
  title: string;
  description?: string;
  crumbs: Crumb[];
  products: ProductCardData[];
  /** Hide the same-day toggle on the same-day collection itself. */
  hideSameDay?: boolean;
  related?: { label: string; href: string }[];
  emptyText?: string;
  /** Staff/admin accounts don't get add-to-cart buttons. */
  staff?: boolean;
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function ProductListing({ basePath, params, eyebrow, title, description, crumbs, products, hideSameDay, related, emptyText, staff }: Props) {
  const { sort, price, sameDayOnly } = parseListingParams(params);
  const href = (patch: Partial<ListingParams>) => {
    const next = { q: params.q, sort, price, sameday: sameDayOnly ? "1" : undefined, ...patch };
    const s = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: `${siteUrl}${c.href}` } : {}) })),
      },
      {
        "@type": "ItemList",
        name: title,
        itemListElement: products.slice(0, 30).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${siteUrl}/product/${p.slug}`, name: p.name })),
      },
    ],
  };

  const chip = (active: boolean) =>
    cn("shrink-0 rounded-full border px-3 py-1.5 text-sm transition", active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary");

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="py-4 text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-1">
              {i > 0 && <ChevronRight className="size-3" aria-hidden />}
              {c.href ? <Link href={c.href} className="hover:text-primary">{c.label}</Link> : <span aria-current="page" className="text-foreground">{c.label}</span>}
            </li>
          ))}
        </ol>
      </nav>

      <header className="max-w-3xl">
        {eyebrow && <p className="text-xs tracking-[0.3em] text-muted-foreground">{eyebrow}</p>}
        <h1 className="mt-1 text-4xl text-primary md:text-5xl">{title}</h1>
        {description && <p className="mt-3 text-muted-foreground">{description}</p>}
      </header>

      {related && related.length > 0 && (
        <nav aria-label="Related collections" className="mt-5 flex gap-2 overflow-x-auto no-scrollbar">
          {related.map((r) => (
            <Link key={r.href} href={r.href} className={chip(r.href === basePath)}>{r.label}</Link>
          ))}
        </nav>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2 border-y border-border py-3">
        <span className="text-sm text-muted-foreground">{products.length} {products.length === 1 ? "product" : "products"}</span>
        <span className="mx-1 h-5 w-px bg-border" aria-hidden />
        <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label="Price">
          {(Object.keys(PRICE_BANDS) as PriceBand[]).map((k) => (
            <Link key={k} href={href({ price: price === k ? undefined : k })} className={chip(price === k)} aria-pressed={price === k}>
              {PRICE_BANDS[k].label}
            </Link>
          ))}
          {!hideSameDay && (
            <Link href={href({ sameday: sameDayOnly ? undefined : "1" })} className={chip(sameDayOnly)} aria-pressed={sameDayOnly}>
              Same-day delivery
            </Link>
          )}
        </div>
        <div className="flex w-full items-center gap-1 overflow-x-auto whitespace-nowrap text-sm no-scrollbar md:ml-auto md:w-auto">
          <span className="text-muted-foreground">Sort:</span>
          {(Object.keys(SORTS) as SortKey[]).map((k) => (
            <Link
              key={k}
              href={href({ sort: k === "featured" ? undefined : k })}
              className={cn("rounded-md px-2 py-1", (sort ?? "featured") === k ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {SORTS[k]}
            </Link>
          ))}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="mt-10 rounded-card border border-dashed border-border bg-card p-10 text-center">
          <SearchX className="mx-auto size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-muted-foreground">{emptyText ?? "No products match these filters."}</p>
          {isFiltered(params) && <Link href={basePath} className="mt-3 inline-block text-sm text-primary hover:underline">Clear filters</Link>}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {products.map((p, i) => (
            <ProductCard key={p.slug} p={p} staff={staff} priority={i < 4} tone={TONE_CYCLE[i % TONE_CYCLE.length]} arch={i % 5 === 1} />
          ))}
        </div>
      )}
    </div>
  );
}
