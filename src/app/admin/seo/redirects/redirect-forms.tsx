"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addRedirect, updateRedirect, type SeoState } from "../actions";

function useToast(state: SeoState) {
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);
}

export function AddRedirectForm() {
  const [state, action, pending] = useActionState<SeoState, FormData>(addRedirect, {});
  const formRef = useRef<HTMLFormElement>(null);
  useToast(state);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);
  return (
    <form ref={formRef} action={action} className="grid gap-3 rounded-card border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
      <div className="space-y-1.5"><Label htmlFor="fromPath">Old address</Label><Input id="fromPath" name="fromPath" required placeholder="/old-bouquets" /></div>
      <div className="space-y-1.5"><Label htmlFor="toPath">Go to</Label><Input id="toPath" name="toPath" required placeholder="/shop/bouquets" /></div>
      <div className="space-y-1.5">
        <Label htmlFor="statusCode">Type</Label>
        <select id="statusCode" name="statusCode" defaultValue="301" className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm">
          <option value="301">Permanent</option>
          <option value="302">Temporary</option>
        </select>
      </div>
      <Button type="submit" disabled={pending}>Add</Button>
    </form>
  );
}

/** Each choice is its own form with the operation in a hidden field (UI Button doesn't submit its own value). */
export function RedirectRowActions({ id, active }: { id: string; active: boolean }) {
  const [state, action, pending] = useActionState<SeoState, FormData>(updateRedirect, {});
  useToast(state);
  const op = (name: "enable" | "disable" | "delete", label: string, variant: "outline" | "destructive" = "outline") => (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="op" value={name} />
      <Button type="submit" size="sm" variant={variant} disabled={pending}>{label}</Button>
    </form>
  );
  return (
    <div className="flex gap-2">
      {active ? op("disable", "Turn off") : op("enable", "Turn on")}
      {op("delete", "Delete", "destructive")}
    </div>
  );
}
