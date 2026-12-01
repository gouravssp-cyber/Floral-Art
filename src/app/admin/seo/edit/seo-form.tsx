"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { saveSeo, type SeoState } from "../actions";

type Values = {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  noIndex: boolean;
  noFollow: boolean;
};

function Counter({ value, ideal, max }: { value: string; ideal: [number, number]; max: number }) {
  const n = value.length;
  const tone = n === 0 ? "text-muted-foreground" : n > max ? "text-destructive" : n >= ideal[0] && n <= ideal[1] ? "text-success" : "text-muted-foreground";
  return <span className={cn("text-xs", tone)}>{n}/{max} · best {ideal[0]}–{ideal[1]}</span>;
}

export function SeoForm({ target, fallback, values }: { target: { kind: "path" | "product"; id: string; url: string }; fallback: { title: string; description: string }; values: Values }) {
  const [state, action, pending] = useActionState<SeoState, FormData>(saveSeo, {});
  const [v, setV] = useState(values);
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  return (
    <form action={action} className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <input type="hidden" name={target.kind === "path" ? "path" : "productId"} value={target.id} />
      <div className="space-y-4 rounded-card border border-border bg-card p-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between"><Label htmlFor="metaTitle">Title (shown in Google)</Label><Counter value={v.metaTitle} ideal={[30, 60]} max={70} /></div>
          <Input id="metaTitle" name="metaTitle" maxLength={70} value={v.metaTitle} onChange={set("metaTitle")} placeholder={fallback.title} />
          <p className="text-xs text-muted-foreground">Used exactly as typed. Put the main search words first, e.g. &ldquo;Birthday Flowers Delivery in Delhi | Floral Art&rdquo;.</p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between"><Label htmlFor="metaDescription">Description</Label><Counter value={v.metaDescription} ideal={[120, 160]} max={170} /></div>
          <Textarea id="metaDescription" name="metaDescription" maxLength={170} rows={3} value={v.metaDescription} onChange={set("metaDescription")} placeholder={fallback.description} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="keywords">Keywords (optional, comma separated)</Label>
          <Input id="keywords" name="keywords" maxLength={300} value={v.keywords} onChange={set("keywords")} placeholder="flower delivery delhi, birthday bouquet" />
        </div>

        <details className="rounded-lg border border-border p-3">
          <summary className="cursor-pointer text-sm font-medium">Sharing preview (WhatsApp, Facebook)</summary>
          <div className="mt-3 space-y-3">
            <div className="space-y-1.5"><Label htmlFor="ogTitle">Share title</Label><Input id="ogTitle" name="ogTitle" maxLength={100} value={v.ogTitle} onChange={set("ogTitle")} placeholder="Same as title" /></div>
            <div className="space-y-1.5"><Label htmlFor="ogDescription">Share description</Label><Textarea id="ogDescription" name="ogDescription" maxLength={300} rows={2} value={v.ogDescription} onChange={set("ogDescription")} placeholder="Same as description" /></div>
            <div className="space-y-1.5"><Label htmlFor="ogImage">Share image link</Label><Input id="ogImage" name="ogImage" maxLength={500} value={v.ogImage} onChange={set("ogImage")} placeholder="/images/products/… or https://…" /></div>
          </div>
        </details>

        <details className="rounded-lg border border-border p-3">
          <summary className="cursor-pointer text-sm font-medium">Advanced</summary>
          <div className="mt-3 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="canonicalUrl">Canonical link</Label>
              <Input id="canonicalUrl" name="canonicalUrl" maxLength={500} value={v.canonicalUrl} onChange={set("canonicalUrl")} placeholder={target.url} />
              <p className="text-xs text-muted-foreground">Only change if this page duplicates another one.</p>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="noIndex" defaultChecked={v.noIndex} className="size-4" /> Hide this page from Google (noindex)</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="noFollow" defaultChecked={v.noFollow} className="size-4" /> Don&apos;t follow links on this page (nofollow)</label>
          </div>
        </details>

        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save SEO"}</Button>
      </div>

      <aside className="h-fit space-y-2 rounded-card border border-border bg-card p-4" aria-label="Google preview">
        <p className="text-xs font-medium text-muted-foreground">Google preview</p>
        <p className="truncate text-xs text-ink">{target.url.replace(/^https?:\/\//, "")}</p>
        <p className="line-clamp-2 text-lg leading-snug text-primary">{v.metaTitle || fallback.title}</p>
        <p className="line-clamp-3 text-sm text-ink/80">{v.metaDescription || fallback.description}</p>
      </aside>
    </form>
  );
}
