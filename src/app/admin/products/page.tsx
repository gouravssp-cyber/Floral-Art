import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Plus } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata = { title: "Products" };

type Props = { searchParams: Promise<{ q?: string; category?: string; show?: string }> };

export default async function AdminProducts({ searchParams }: Props) {
  await requireRole("STAFF");
  const { q, category, show } = await searchParams;
  const where: Prisma.ProductWhereInput = {
    ...(show === "hidden" ? { isActive: false } : show === "all" ? {} : { isActive: true }),
    ...(category ? { category: { slug: category } } : {}),
    ...(q ? { name: { contains: q.trim() } } : {}),
  };
  const [products, categories] = await Promise.all([
    db.product.findMany({
      where,
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        variants: { orderBy: { priceRetail: "asc" } },
      },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" }, select: { slug: true, name: true } }),
  ]);

  const link = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q, category, show, ...extra })) if (v) p.set(k, v);
    const s = p.toString();
    return `/admin/products${s ? `?${s}` : ""}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-sans text-2xl font-semibold">Products</h1>
        <div className="flex flex-wrap gap-2">
          <form action="/admin/products" className="flex gap-2">
            {category && <input type="hidden" name="category" value={category} />}
            {show && <input type="hidden" name="show" value={show} />}
            <label htmlFor="q" className="sr-only">Search products</label>
            <input id="q" name="q" defaultValue={q} placeholder="Search products" className="h-9 w-48 rounded-lg border border-input bg-card px-3 text-sm" />
          </form>
          <Link href="/admin/products/new" className="inline-flex h-9 items-center gap-1 rounded-lg bg-primary px-4 text-sm text-primary-foreground hover:bg-primary-hover">
            <Plus className="size-4" aria-hidden /> New product
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-1">
        <Link href={link({ category: undefined })} className={cn("rounded-full border px-3 py-1.5 text-sm", !category ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>All</Link>
        {categories.map((c) => (
          <Link key={c.slug} href={link({ category: c.slug })} className={cn("rounded-full border px-3 py-1.5 text-sm", category === c.slug ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>
            {c.name}
          </Link>
        ))}
        <span className="mx-1 self-center text-muted-foreground">|</span>
        {[["", "Visible"], ["hidden", "Hidden"], ["all", "Both"]].map(([v, label]) => (
          <Link key={label} href={link({ show: v || undefined })} className={cn("rounded-full border px-3 py-1.5 text-sm", (show ?? "") === v ? "border-primary bg-accent" : "border-border bg-card")}>{label}</Link>
        ))}
      </div>

      <div className="overflow-hidden rounded-card border border-border bg-card">
        {products.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No products found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => {
                const v = p.variants[0];
                const stock = p.variants.reduce((n, x) => n + Math.max(0, x.stock - x.reserved), 0);
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:text-primary">
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-md bg-muted">
                          {p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="44px" className="object-cover" />}
                        </span>
                        <span className="font-medium">{p.name}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{p.category.name}</TableCell>
                    <TableCell className="text-right">{v ? formatINR(v.priceRetail) : "—"}<div className="text-xs text-muted-foreground">{v?.name}</div></TableCell>
                    <TableCell className={cn("text-right", stock <= (v?.lowStockAt ?? 0) && "font-medium text-destructive")}>{stock}</TableCell>
                    <TableCell>
                      <span className={cn("rounded-full px-2 py-0.5 text-xs", p.isActive ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground")}>
                        {p.isActive ? "Visible" : "Hidden"}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
