"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { saveProductImage } from "@/lib/media";

export type ProductFormState = { error?: string; ok?: string };

const rupees = z.coerce.number().min(0).max(1_000_000);
const optionalRupees = z.preprocess((v) => (v === "" || v == null ? undefined : v), rupees.optional());

const variantSchema = z.object({
  id: z.string().max(40).optional(),
  name: z.string().trim().min(1, "Each size needs a name").max(60),
  price: rupees,
  mrp: optionalRupees,
  stock: z.coerce.number().int().min(0).max(1_000_000),
});

const productSchema = z.object({
  id: z.string().max(40).optional(),
  name: z.string().trim().min(2, "Enter a product name").max(120),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "URL can only use lowercase letters, numbers and dashes").max(120),
  categoryId: z.string().min(1, "Choose a category").max(40),
  description: z.string().trim().max(5000).optional(),
  tags: z.string().max(500).optional(),
  hsnCode: z.string().trim().max(12).optional(),
  gstPercent: z.coerce.number().min(0).max(28),
  isActive: z.boolean(),
});

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const paise = (r: number) => Math.round(r * 100);

export async function saveProduct(_prev: ProductFormState, formData: FormData): Promise<ProductFormState> {
  let productId: string;
  try {
    await requireRole("STAFF");

    const parsed = productSchema.safeParse({
      id: formData.get("id") || undefined,
      name: formData.get("name"),
      slug: (formData.get("slug") as string) || slugify(String(formData.get("name") ?? "")),
      categoryId: formData.get("categoryId"),
      description: formData.get("description") || undefined,
      tags: formData.get("tags") || undefined,
      hsnCode: formData.get("hsnCode") || undefined,
      gstPercent: formData.get("gstPercent") || 0,
      isActive: formData.get("isActive") === "on",
    });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
    const p = parsed.data;

    // Variants come in as parallel arrays; rows with an empty name are ignored (lets admins leave the "add" row blank).
    const ids = formData.getAll("variantId").map(String);
    const names = formData.getAll("variantName").map(String);
    const prices = formData.getAll("variantPrice").map(String);
    const mrps = formData.getAll("variantMrp").map(String);
    const stocks = formData.getAll("variantStock").map(String);
    const rows = names
      .map((name, i) => ({ id: ids[i] || undefined, name, price: prices[i], mrp: mrps[i], stock: stocks[i] || "0" }))
      .filter((r) => r.name.trim() !== "");
    if (rows.length === 0) return { error: "Add at least one size with a price." };
    const variants: z.infer<typeof variantSchema>[] = [];
    for (const r of rows) {
      const v = variantSchema.safeParse(r);
      if (!v.success) return { error: v.error.issues[0]?.message ?? "Check the sizes and prices." };
      if (v.data.mrp != null && v.data.mrp <= v.data.price) return { error: `MRP for "${v.data.name}" must be higher than the price, or left empty.` };
      variants.push(v.data);
    }

    const tags = (p.tags ?? "")
      .split(",")
      .map((t) => slugify(t))
      .filter(Boolean);

    const data = {
      name: p.name,
      slug: p.slug,
      categoryId: p.categoryId,
      description: p.description ?? null,
      tags,
      hsnCode: p.hsnCode ?? null,
      gstRateBp: Math.round(p.gstPercent * 100),
      isActive: p.isActive,
    };

    productId = await db.$transaction(async (tx) => {
      const product = p.id ? await tx.product.update({ where: { id: p.id }, data }) : await tx.product.create({ data });

      const keepIds = variants.map((v) => v.id).filter(Boolean) as string[];
      // Variants removed from the form: hide them (keeps order history intact).
      await tx.productVariant.updateMany({ where: { productId: product.id, id: { notIn: keepIds } }, data: { isActive: false } });
      for (const v of variants) {
        const vData = { name: v.name, priceRetail: paise(v.price), mrp: v.mrp != null ? paise(v.mrp) : null, stock: v.stock, isActive: true };
        if (v.id) {
          await tx.productVariant.update({ where: { id: v.id, productId: product.id }, data: vData });
        } else {
          const sku = `FA-${product.slug}-${slugify(v.name)}`.toUpperCase().slice(0, 40);
          await tx.productVariant.create({ data: { ...vData, productId: product.id, sku: `${sku}-${Date.now().toString(36).toUpperCase()}`.slice(0, 48) } });
        }
      }

      const removeImages = formData.getAll("removeImage").map(String).filter(Boolean);
      if (removeImages.length) await tx.productImage.deleteMany({ where: { productId: product.id, id: { in: removeImages } } });
      return product.id;
    });

    // New photos (saved after the transaction; files on disk aren't transactional).
    const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length > 8) return { error: "Upload at most 8 photos at a time." };
    let order = await db.productImage.count({ where: { productId } });
    for (const f of files) {
      const url = await saveProductImage(f);
      await db.productImage.create({ data: { productId, url, alt: p.name, sortOrder: order++ } });
    }

    revalidatePath("/admin/products");
    revalidatePath(`/product/${p.slug}`);
    revalidatePath("/");
    if (p.id) return { ok: "Product saved." };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return { error: "Another product already uses that URL. Change the URL slug." };
    if (err instanceof AppError) return { error: err.message };
    console.error(err);
    return { error: "Could not save the product." };
  }
  redirect(`/admin/products/${productId}?created=1`);
}
