"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addBlackout, removeBlackout, saveSlot, saveZone, type DeliveryState } from "./actions";

function useToast(s: DeliveryState) {
  useEffect(() => {
    if (s.ok) toast.success(s.ok);
    if (s.error) toast.error(s.error);
  }, [s]);
}

const input = "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm";
const label = "mb-1 block text-xs font-medium text-muted-foreground";

export type ZoneRow = { id?: string; name: string; pincodes: string; fee: string; sameDay: boolean; isActive: boolean };

export function ZoneForm({ zone }: { zone?: ZoneRow }) {
  const [state, action, pending] = useActionState(saveZone, {});
  useToast(state);
  const z = zone ?? { name: "", pincodes: "", fee: "0", sameDay: true, isActive: true };
  return (
    <form action={action} className="grid gap-3 rounded-lg border border-border p-3 md:grid-cols-[10rem_1fr_6rem_auto]">
      {zone?.id && <input type="hidden" name="id" value={zone.id} />}
      <div><label className={label}>Zone name</label><input name="name" defaultValue={z.name} required className={input} placeholder="e.g. South Delhi" /></div>
      <div>
        <label className={label}>Pincodes (comma separated; 110* = all starting 110)</label>
        <textarea name="pincodes" defaultValue={z.pincodes} rows={1} className={`${input} h-auto min-h-9 py-1.5`} placeholder="110074, 110030 or 122*" />
      </div>
      <div><label className={label}>Fee ₹</label><input name="fee" defaultValue={z.fee} inputMode="decimal" className={input} /></div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="sameDay" defaultChecked={z.sameDay} className="accent-primary" /> Same-day</label>
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="isActive" defaultChecked={z.isActive} className="accent-primary" /> Active</label>
        <Button type="submit" size="sm" disabled={pending}>{zone?.id ? "Save" : "Add zone"}</Button>
      </div>
    </form>
  );
}

export type SlotRow = { id?: string; label: string; startTime: string; endTime: string; cutoffTime: string; capacity: string; extraFee: string; isActive: boolean };

export function SlotForm({ slot }: { slot?: SlotRow }) {
  const [state, action, pending] = useActionState(saveSlot, {});
  useToast(state);
  const s = slot ?? { label: "", startTime: "09:00", endTime: "12:00", cutoffTime: "08:00", capacity: "40", extraFee: "0", isActive: true };
  return (
    <form action={action} className="grid grid-cols-2 gap-3 rounded-lg border border-border p-3 md:grid-cols-[1fr_5.5rem_5.5rem_6.5rem_5rem_5.5rem_auto]">
      {slot?.id && <input type="hidden" name="id" value={slot.id} />}
      <div className="col-span-2 md:col-span-1"><label className={label}>Slot name</label><input name="label" defaultValue={s.label} required className={input} placeholder="4 PM – 9 PM" /></div>
      <div><label className={label}>Starts</label><input name="startTime" type="time" defaultValue={s.startTime} className={input} /></div>
      <div><label className={label}>Ends</label><input name="endTime" type="time" defaultValue={s.endTime} className={input} /></div>
      <div><label className={label}>Same-day cut-off</label><input name="cutoffTime" type="time" defaultValue={s.cutoffTime} className={input} /></div>
      <div><label className={label}>Orders/day</label><input name="capacity" inputMode="numeric" defaultValue={s.capacity} className={input} /></div>
      <div><label className={label}>Extra ₹</label><input name="extraFee" inputMode="decimal" defaultValue={s.extraFee} className={input} /></div>
      <div className="col-span-2 flex items-end gap-3 md:col-span-1">
        <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" name="isActive" defaultChecked={s.isActive} className="accent-primary" /> Active</label>
        <Button type="submit" size="sm" disabled={pending}>{slot?.id ? "Save" : "Add slot"}</Button>
      </div>
    </form>
  );
}

export function BlackoutAdd() {
  const [state, action, pending] = useActionState(addBlackout, {});
  useToast(state);
  return (
    <form action={action} className="flex flex-wrap items-end gap-2">
      <div><label className={label} htmlFor="bo-date">Date</label><input id="bo-date" name="date" type="date" required className={input} /></div>
      <div className="min-w-48 flex-1"><label className={label} htmlFor="bo-reason">Reason (optional)</label><input id="bo-reason" name="reason" maxLength={120} className={input} placeholder="e.g. Holi — shop closed" /></div>
      <Button type="submit" size="sm" disabled={pending}>Add closed date</Button>
    </form>
  );
}

export function BlackoutRemove({ id }: { id: string }) {
  const [state, action, pending] = useActionState(removeBlackout, {});
  useToast(state);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <Button type="submit" size="sm" variant="ghost" disabled={pending}>Remove</Button>
    </form>
  );
}
