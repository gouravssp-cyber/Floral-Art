"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { saveCoupon, type CouponState } from "./actions";

export type CouponRow = {
  id?: string; code: string; type: "PERCENT" | "FLAT"; value: string; minOrder: string; maxDiscount: string; usageLimit: string;
  validFrom: string; validTo: string; isActive: boolean; isPublic: boolean; title: string; description: string; usedCount?: number;
};

const input = "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm";
const label = "mb-1 block text-xs font-medium text-muted-foreground";

export function CouponForm({ coupon }: { coupon?: CouponRow }) {
  const [state, action, pending] = useActionState<CouponState, FormData>(saveCoupon, {});
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);
  const c = coupon ?? { code: "", type: "PERCENT" as const, value: "", minOrder: "", maxDiscount: "", usageLimit: "", validFrom: "", validTo: "", isActive: true, isPublic: true, title: "", description: "" };
  return (
    <form action={action} className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2 lg:grid-cols-6">
      {coupon?.id && <input type="hidden" name="id" value={coupon.id} />}
      <div><label className={label}>Code</label><input name="code" defaultValue={c.code} required className={`${input} uppercase`} placeholder="FLOWERS10" /></div>
      <div>
        <label className={label}>Type</label>
        <select name="type" defaultValue={c.type} className={input}><option value="PERCENT">% off</option><option value="FLAT">₹ off</option></select>
      </div>
      <div><label className={label}>Discount (% or ₹)</label><input name="value" defaultValue={c.value} inputMode="decimal" required className={input} /></div>
      <div><label className={label}>Min order ₹</label><input name="minOrder" defaultValue={c.minOrder} inputMode="decimal" className={input} /></div>
      <div><label className={label}>Max discount ₹</label><input name="maxDiscount" defaultValue={c.maxDiscount} inputMode="decimal" className={input} placeholder="no cap" /></div>
      <div><label className={label}>Total uses</label><input name="usageLimit" defaultValue={c.usageLimit} inputMode="numeric" className={input} placeholder="unlimited" /></div>
      <div><label className={label}>Starts</label><input name="validFrom" type="date" defaultValue={c.validFrom} className={input} /></div>
      <div><label className={label}>Ends</label><input name="validTo" type="date" defaultValue={c.validTo} className={input} /></div>
      <div className="sm:col-span-2"><label className={label}>Offer title (shown on Offers page)</label><input name="title" defaultValue={c.title} maxLength={80} className={input} placeholder="10% off your first bouquet" /></div>
      <div className="sm:col-span-2"><label className={label}>Short description</label><input name="description" defaultValue={c.description} maxLength={300} className={input} placeholder="Valid on orders above ₹999" /></div>
      <div className="flex flex-wrap items-end gap-3 sm:col-span-2 lg:col-span-6">
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="isActive" defaultChecked={c.isActive} className="accent-primary" /> Active</label>
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="isPublic" defaultChecked={c.isPublic} className="accent-primary" /> Show on Offers page</label>
        {coupon?.usedCount != null && <span className="text-xs text-muted-foreground">Used {coupon.usedCount}×</span>}
        <Button type="submit" size="sm" disabled={pending} className="ml-auto">{coupon?.id ? "Save" : "Add coupon"}</Button>
      </div>
    </form>
  );
}
