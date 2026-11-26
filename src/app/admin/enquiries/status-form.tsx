"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateEnquiry, type State } from "./actions";

export function EnquiryStatusForm({ id, status, notes }: { id: string; status: string; notes: string }) {
  const [state, action, pending] = useActionState<State, FormData>(updateEnquiry, {});
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`st-${id}`}>Status</label>
      <select id={`st-${id}`} name="status" defaultValue={status} className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm">
        {["NEW", "CONTACTED", "QUOTED", "CLOSED"].map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}
      </select>
      <label className="sr-only" htmlFor={`nt-${id}`}>Notes</label>
      <input id={`nt-${id}`} name="adminNotes" defaultValue={notes} maxLength={1000} placeholder="Notes (quote, follow-up…)" className="h-9 min-w-48 flex-1 rounded-lg border border-input bg-transparent px-2 text-sm" />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>Save</Button>
    </form>
  );
}
