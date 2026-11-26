"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { submitReview, type ReviewState } from "./review-actions";

export function ReviewForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, {});
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);

  if (state.ok) return <p role="status" className="rounded-lg bg-secondary px-4 py-3 text-sm">{state.ok}</p>;

  return (
    <form action={action} className="space-y-3 rounded-card border border-border bg-card p-4">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating || ""} />
      <fieldset>
        <legend className="text-sm font-medium">Your rating</legend>
        <div className="mt-1 flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button key={i} type="button" onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} aria-label={`${i} star${i > 1 ? "s" : ""}`} aria-pressed={rating === i}>
              <Star className={cn("size-7 transition", i <= (hover || rating) ? "fill-gold text-gold" : "text-border")} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="space-y-1.5"><Label htmlFor="rv-title">Title (optional)</Label><Input id="rv-title" name="title" maxLength={100} /></div>
      <div className="space-y-1.5"><Label htmlFor="rv-body">Your review</Label><Textarea id="rv-body" name="body" required rows={4} maxLength={2000} placeholder="How were the flowers, the freshness and the delivery?" /></div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending} className="rounded-full">{pending ? "Sending…" : "Submit review"}</Button>
    </form>
  );
}
