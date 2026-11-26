"use client";

import { useActionState, useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveProduct, type ProductFormState } from "../actions";

type Variant = { id?: string; name: string; price: string; mrp: string; stock: string };
type Props = {
  product?: {
    id: string; name: string; slug: string; categoryId: string; description: string; tags: string; hsnCode: string; gstPercent: number; isActive: boolean;
    images: { id: string; url: string }[];
    variants: Variant[];
  };
  categories: { id: string; name: string }[];
};

export function ProductForm({ product, categories }: Props) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, {});
  const [variants, setVariants] = useState<Variant[]>(product?.variants.length ? product.variants : [{ name: "Standard", price: "", mrp: "", stock: "0" }]);
  const [removed, setRemoved] = useState<string[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);

  const setV = (i: number, k: keyof Variant, v: string) => setVariants((rows) => rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));

  return (
    <form action={action} className="grid gap-4 lg:grid-cols-[1fr_320px]">
      {product && <input type="hidden" name="id" value={product.id} />}
      {removed.map((id) => <input key={id} type="hidden" name="removeImage" value={id} />)}

      <div className="space-y-4">
        <section className="space-y-4 rounded-card border border-border bg-card p-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Product name</Label>
            <Input id="name" name="name" required defaultValue={product?.name} maxLength={120} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={product?.description} rows={5} maxLength={5000} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="categoryId">Category</Label>
              <select id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? categories[0]?.id} className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">Page URL</Label>
              <div className="flex items-center rounded-lg border border-input text-sm">
                <span className="pl-3 text-muted-foreground">/product/</span>
                <input id="slug" name="slug" defaultValue={product?.slug} placeholder="auto from name" className="h-9 min-w-0 flex-1 bg-transparent pr-3 outline-none" />
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tags">Tags</Label>
            <Input id="tags" name="tags" defaultValue={product?.tags} placeholder="rose, birthday, same-day, bestseller" />
            <p className="text-xs text-muted-foreground">
              Comma-separated. Controls where it appears: flower (rose, lily, orchid, hydrangea), occasion (birthday, anniversary, love, congratulations, sympathy, get-well) and badges (same-day, bestseller, premium, new).
            </p>
          </div>
        </section>

        <section className="rounded-card border border-border bg-card p-4">
          <h2 className="font-sans font-semibold">Sizes &amp; prices</h2>
          <p className="mt-1 text-xs text-muted-foreground">Prices in ₹, including GST. MRP is optional (shown crossed out).</p>
          <div className="mt-3 space-y-2">
            <div className="hidden grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_4.5rem_2.25rem] gap-2 text-xs font-medium text-muted-foreground xl:grid">
              <span>Size / option</span><span>Price ₹</span><span>MRP ₹</span><span>Stock</span><span />
            </div>
            {variants.map((v, i) => (
              <div
                key={v.id ?? `new-${i}`}
                className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_2.25rem] gap-2 rounded-lg border border-border p-2 xl:grid-cols-[minmax(0,1fr)_5.5rem_5.5rem_4.5rem_2.25rem] xl:border-0 xl:p-0"
              >
                <input type="hidden" name="variantId" value={v.id ?? ""} />
                <Input name="variantName" aria-label="Size name" value={v.name} onChange={(e) => setV(i, "name", e.target.value)} placeholder="Size name, e.g. Standard" className="col-span-4 xl:col-span-1" />
                <Input name="variantPrice" aria-label="Price in rupees" inputMode="decimal" value={v.price} onChange={(e) => setV(i, "price", e.target.value)} placeholder="Price" />
                <Input name="variantMrp" aria-label="MRP in rupees" inputMode="decimal" value={v.mrp} onChange={(e) => setV(i, "mrp", e.target.value)} placeholder="MRP" />
                <Input name="variantStock" aria-label="Stock" inputMode="numeric" value={v.stock} onChange={(e) => setV(i, "stock", e.target.value)} placeholder="Stock" />
                <button
                  type="button"
                  aria-label="Remove size"
                  disabled={variants.length === 1}
                  onClick={() => setVariants((rows) => rows.filter((_, j) => j !== i))}
                  className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-destructive disabled:opacity-30"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => setVariants((rows) => [...rows, { name: "", price: "", mrp: "", stock: "0" }])}>
              <Plus className="mr-1 size-4" aria-hidden /> Add size
            </Button>
          </div>
        </section>

        <section className="rounded-card border border-border bg-card p-4">
          <h2 className="font-sans font-semibold">Photos</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {product?.images.filter((img) => !removed.includes(img.id)).map((img, i) => (
              <div key={img.id} className="relative size-24 overflow-hidden rounded-lg border border-border">
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
                {i === 0 && <span className="absolute bottom-0 left-0 right-0 bg-black/50 text-center text-[10px] text-white">Main photo</span>}
                <button type="button" aria-label="Remove photo" onClick={() => setRemoved((r) => [...r, img.id])} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-white/90 text-destructive shadow">
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element -- local blob preview
              <img key={src} src={src} alt="" className="size-24 rounded-lg border border-dashed border-primary object-cover" />
            ))}
          </div>
          <Label htmlFor="images" className="mt-3 block text-sm">Add photos (JPG, PNG or WebP, up to 5 MB each)</Label>
          <input
            id="images"
            name="images"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))}
            className="mt-1.5 block text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm"
          />
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-card border border-border bg-card p-4 lg:sticky lg:top-20">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="size-4 accent-primary" />
          Visible on the website
        </label>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="hsnCode">HSN code</Label>
            <Input id="hsnCode" name="hsnCode" defaultValue={product?.hsnCode ?? "0603"} maxLength={12} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="gstPercent">GST %</Label>
            <Input id="gstPercent" name="gstPercent" inputMode="decimal" defaultValue={String(product?.gstPercent ?? 0)} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">Confirm GST rates with your CA. Prices above include GST.</p>
        <Button type="submit" disabled={pending} className="w-full">{pending ? "Saving…" : product ? "Save changes" : "Create product"}</Button>
        {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
        {product && (
          <a href={`/product/${product.slug}`} target="_blank" className="block text-center text-sm text-primary hover:underline">
            View on website
          </a>
        )}
      </aside>
    </form>
  );
}
