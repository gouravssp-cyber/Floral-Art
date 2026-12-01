import Link from "next/link";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { SEO_ROUTES } from "@/lib/seo";
import { SeoTabs } from "./seo-tabs";

export const metadata = { title: "SEO" };

type Props = { searchParams: Promise<{ tab?: string }> };

function Status({ custom, noIndex }: { custom: boolean; noIndex?: boolean }) {
  if (noIndex) return <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">Hidden from Google</span>;
  return custom ? (
    <span className="rounded-full bg-success px-2 py-0.5 text-xs font-medium text-white">Custom</span>
  ) : (
    <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">Default</span>
  );
}

/** SEO panel home: every public page and product with whether it has custom SEO. */
export default async function SeoHome({ searchParams }: Props) {
  await requireRole("SEO");
  const tab = (await searchParams).tab === "products" ? "products" : "pages";

  const intro = (
    <div className="space-y-3">
      <h1 className="font-sans text-2xl font-semibold">SEO</h1>
      <p className="text-sm text-muted-foreground">
        Set the title and description Google shows for each page. Leave a field empty to keep the automatic text. Changes go live immediately.
      </p>
      <SeoTabs active={tab} />
    </div>
  );

  if (tab === "products") {
    const products = await db.product.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true, isActive: true, seo: { select: { metaTitle: true, metaDescription: true, noIndex: true } } },
    });
    return (
      <div className="space-y-4">
        {intro}
        <ul className="divide-y divide-border rounded-card border border-border bg-card">
          {products.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium">{p.name} {!p.isActive && <span className="text-xs text-muted-foreground">(hidden from shop)</span>}</p>
                <p className="truncate text-xs text-muted-foreground">/product/{p.slug}</p>
              </div>
              <div className="flex items-center gap-3">
                <Status custom={!!(p.seo?.metaTitle || p.seo?.metaDescription)} noIndex={p.seo?.noIndex} />
                <Link href={`/admin/seo/edit?product=${p.id}`} className="rounded-lg border border-border px-3 py-1.5 hover:border-primary">Edit</Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const saved = await db.routeSeo.findMany({ include: { seo: { select: { metaTitle: true, metaDescription: true, noIndex: true } } } });
  const byPath = new Map(saved.map((r) => [r.path, r.seo]));
  const groups = ["Pages", "Shop", "Occasions"] as const;

  return (
    <div className="space-y-4">
      {intro}
      {groups.map((g) => (
        <section key={g} className="space-y-2">
          <h2 className="font-sans text-sm font-semibold text-muted-foreground">{g}</h2>
          <ul className="divide-y divide-border rounded-card border border-border bg-card">
            {SEO_ROUTES.filter((r) => r.group === g).map((r) => {
              const seo = byPath.get(r.path);
              return (
                <li key={r.path} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium">{r.label}</p>
                    <p className="truncate text-xs text-muted-foreground">{r.path}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Status custom={!!(seo?.metaTitle || seo?.metaDescription)} noIndex={seo?.noIndex} />
                    <Link href={`/admin/seo/edit?path=${encodeURIComponent(r.path)}`} className="rounded-lg border border-border px-3 py-1.5 hover:border-primary">Edit</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
