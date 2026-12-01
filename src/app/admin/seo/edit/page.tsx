import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { getRouteSeo, SEO_ROUTES } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { SeoForm } from "./seo-form";

export const metadata = { title: "Edit SEO" };

type Props = { searchParams: Promise<{ path?: string; product?: string }> };

export default async function EditSeo({ searchParams }: Props) {
  await requireRole("SEO");
  const sp = await searchParams;

  let target: { kind: "path" | "product"; id: string; label: string; url: string; fallbackTitle: string; fallbackDescription: string };
  let seo;
  if (sp.path) {
    const route = SEO_ROUTES.find((r) => r.path === sp.path);
    if (!route) notFound();
    seo = await getRouteSeo(route.path);
    target = {
      kind: "path",
      id: route.path,
      label: route.label,
      url: `${SITE_URL}${route.path === "/" ? "" : route.path}`,
      fallbackTitle: route.path === "/" ? "Floral Art | Fresh Flowers & Decor in Delhi NCR" : `${route.label} | Floral Art`,
      fallbackDescription: "Automatic description from the page.",
    };
  } else if (sp.product) {
    const p = await db.product.findUnique({ where: { id: sp.product }, include: { seo: true } });
    if (!p) notFound();
    seo = p.seo;
    target = {
      kind: "product",
      id: p.id,
      label: p.name,
      url: `${SITE_URL}/product/${p.slug}`,
      fallbackTitle: `${p.name} — Buy Online, Delivery in Delhi NCR | Floral Art`,
      fallbackDescription: `${p.name} from Floral Art. ${p.description ?? "Fresh flowers"} Same-day delivery across Delhi NCR.`.slice(0, 160),
    };
  } else notFound();

  return (
    <div className="space-y-4">
      <Link href={target.kind === "product" ? "/admin/seo?tab=products" : "/admin/seo"} className="text-sm text-primary hover:underline">← All {target.kind === "product" ? "products" : "pages"}</Link>
      <div>
        <h1 className="font-sans text-2xl font-semibold">SEO · {target.label}</h1>
        <a href={target.url} target="_blank" rel="noopener" className="text-sm text-muted-foreground hover:text-primary">{target.url} ↗</a>
      </div>
      <SeoForm
        target={{ kind: target.kind, id: target.id, url: target.url }}
        fallback={{ title: target.fallbackTitle, description: target.fallbackDescription }}
        values={{
          metaTitle: seo?.metaTitle ?? "",
          metaDescription: seo?.metaDescription ?? "",
          keywords: seo?.keywords ?? "",
          canonicalUrl: seo?.canonicalUrl ?? "",
          ogTitle: seo?.ogTitle ?? "",
          ogDescription: seo?.ogDescription ?? "",
          ogImage: seo?.ogImage ?? "",
          noIndex: seo?.noIndex ?? false,
          noFollow: seo?.noFollow ?? false,
        }}
      />
    </div>
  );
}
