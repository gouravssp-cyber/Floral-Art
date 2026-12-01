import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { SeoTabs } from "../seo-tabs";
import { AddRedirectForm, RedirectRowActions } from "./redirect-forms";

export const metadata = { title: "Redirects · SEO" };

export default async function RedirectsPage() {
  await requireRole("SEO");
  const redirects = await db.redirect.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <h1 className="font-sans text-2xl font-semibold">SEO</h1>
      <SeoTabs active="redirects" />
      <p className="text-sm text-muted-foreground">
        Send old links (from a previous website, printed cards or ads) to the right page. Only used when the old address doesn&apos;t exist on this site.
      </p>
      <AddRedirectForm />
      {redirects.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">No redirects yet.</p>
      ) : (
        <ul className="divide-y divide-border rounded-card border border-border bg-card">
          {redirects.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="min-w-0">
                <p className={r.isActive ? "font-medium" : "font-medium text-muted-foreground line-through"}>{r.fromPath} → {r.toPath}</p>
                <p className="text-xs text-muted-foreground">{r.statusCode === 301 ? "Permanent (301)" : "Temporary (302)"} · used {r.hits} times</p>
              </div>
              <RedirectRowActions id={r.id} active={r.isActive} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
