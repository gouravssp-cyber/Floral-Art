import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { ProductForm } from "./product-form";

export const metadata = { title: "Product" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

const rupees = (p: number | null | undefined) => (p == null ? "" : String(p / 100));

export default async function AdminProductPage({ params, searchParams }: Props) {
  await requireRole("STAFF");
  const { id } = await params;
  const { created } = await searchParams;
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });

  if (id === "new") {
    return (
      <div className="space-y-4">
        <Back />
        <h1 className="font-sans text-2xl font-semibold">New product</h1>
        <ProductForm categories={categories} />
      </div>
    );
  }

  const p = await db.product.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: "asc" } }, variants: { where: { isActive: true }, orderBy: { priceRetail: "asc" } } },
  });
  if (!p) notFound();

  return (
    <div className="space-y-4">
      <Back />
      <h1 className="font-sans text-2xl font-semibold">{p.name}</h1>
      {created && <p className="rounded-lg bg-secondary px-3 py-2 text-sm">Product created.</p>}
      <ProductForm
        categories={categories}
        product={{
          id: p.id,
          name: p.name,
          slug: p.slug,
          categoryId: p.categoryId,
          description: p.description ?? "",
          tags: Array.isArray(p.tags) ? (p.tags as string[]).join(", ") : "",
          hsnCode: p.hsnCode ?? "",
          gstPercent: p.gstRateBp / 100,
          isActive: p.isActive,
          images: p.images.map((i) => ({ id: i.id, url: i.url })),
          variants: p.variants.map((v) => ({ id: v.id, name: v.name, price: rupees(v.priceRetail), mrp: rupees(v.mrp), stock: String(v.stock) })),
        }}
      />
    </div>
  );
}

function Back() {
  return (
    <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
      <ArrowLeft className="size-4" aria-hidden /> All products
    </Link>
  );
}
