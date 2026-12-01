import { notFound, permanentRedirect, redirect } from "next/navigation";
import { db } from "@/lib/db";

type Props = { params: Promise<{ missing: string[] }> };

/**
 * Only reached when no real page matches the URL. Applies redirects saved in Admin → SEO → Redirects
 * (e.g. old website links), otherwise shows the normal 404 page.
 */
export default async function MissingPage({ params }: Props) {
  const { missing } = await params;
  const path = `/${missing.map((s) => decodeURIComponent(s)).join("/")}`.toLowerCase().replace(/\/+$/, "");
  const r = await db.redirect.findFirst({ where: { fromPath: path, isActive: true } });
  if (!r) notFound();
  await db.redirect.update({ where: { id: r.id }, data: { hits: { increment: 1 } } }).catch(() => undefined);
  if (r.statusCode === 302) redirect(r.toPath);
  permanentRedirect(r.toPath);
}
