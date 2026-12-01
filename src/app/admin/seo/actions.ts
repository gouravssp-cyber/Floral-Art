"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { isSeoRoute } from "@/lib/seo";
import { redirectSchema, seoSchema } from "./schema";

export type SeoState = { ok?: string; error?: string };

/** SEO role (and ADMIN) — touches only SEO tables, never prices, stock or orders. */
export async function saveSeo(_p: SeoState, fd: FormData): Promise<SeoState> {
  try {
    const user = await requireRole("SEO");
    const str = (k: string) => (fd.get(k) as string | null) ?? undefined;
    const parsed = seoSchema.safeParse({
      path: str("path") || undefined,
      productId: str("productId") || undefined,
      metaTitle: str("metaTitle"),
      metaDescription: str("metaDescription"),
      keywords: str("keywords"),
      canonicalUrl: str("canonicalUrl"),
      ogTitle: str("ogTitle"),
      ogDescription: str("ogDescription"),
      ogImage: str("ogImage"),
      noIndex: fd.get("noIndex") === "on",
      noFollow: fd.get("noFollow") === "on",
    });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the fields." };
    const { path, productId, ...fields } = parsed.data;
    const data = { ...fields, updatedById: user.id };

    if (path) {
      if (!isSeoRoute(path)) return { error: "Unknown page." };
      const existing = await db.routeSeo.findUnique({ where: { path } });
      if (existing) await db.seoMeta.update({ where: { id: existing.seoId }, data });
      else await db.routeSeo.create({ data: { path, seo: { create: data } } });
      revalidatePath(path);
    } else {
      const product = await db.product.findUnique({ where: { id: productId! }, select: { slug: true, seoId: true } });
      if (!product) return { error: "Product not found." };
      if (product.seoId) await db.seoMeta.update({ where: { id: product.seoId }, data });
      else await db.product.update({ where: { id: productId! }, data: { seo: { create: data } } });
      revalidatePath(`/product/${product.slug}`);
    }
    revalidatePath("/admin/seo");
    return { ok: "SEO saved. It's live on the page now." };
  } catch {
    return { error: "Could not save." };
  }
}

export async function addRedirect(_p: SeoState, fd: FormData): Promise<SeoState> {
  try {
    await requireRole("SEO");
    const parsed = redirectSchema.safeParse({ fromPath: fd.get("fromPath"), toPath: fd.get("toPath"), statusCode: fd.get("statusCode") });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the redirect." };
    await db.redirect.create({ data: parsed.data });
    revalidatePath("/admin/seo/redirects");
    return { ok: "Redirect added." };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { error: "There's already a redirect from that address." };
    return { error: "Could not add the redirect." };
  }
}

export async function updateRedirect(_p: SeoState, fd: FormData): Promise<SeoState> {
  try {
    await requireRole("SEO");
    const id = String(fd.get("id") ?? "");
    const op = String(fd.get("op") ?? "");
    if (!id || !["enable", "disable", "delete"].includes(op)) return { error: "Invalid action." };
    if (op === "delete") await db.redirect.delete({ where: { id } });
    else await db.redirect.update({ where: { id }, data: { isActive: op === "enable" } });
    revalidatePath("/admin/seo/redirects");
    return { ok: op === "delete" ? "Redirect removed." : op === "enable" ? "Redirect turned on." : "Redirect turned off." };
  } catch {
    return { error: "Could not update the redirect." };
  }
}
