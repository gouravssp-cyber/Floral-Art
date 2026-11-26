"use client";

import { useActionState, useRef, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitCustomOrder, type EnquiryState } from "./actions";

const KINDS = ["Bouquet", "Arrangement", "Event / wedding decor", "Bulk / wholesale", "Something else"];

export function CustomOrderForm({ defaultKind }: { defaultKind?: string }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitCustomOrder, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state.ok]);

  if (state.ok) {
    return (
      <div role="status" className="rounded-card border border-border bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-success" aria-hidden />
        <p className="mt-3 font-serif text-2xl text-primary">Request received</p>
        <p className="mt-1 text-sm text-muted-foreground">{state.ok}</p>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  return (
    <form ref={ref} action={action} className="grid gap-4 rounded-card border border-border bg-card p-5 sm:grid-cols-2" noValidate>
      <div className="space-y-1.5"><Label htmlFor="name">Your name *</Label><Input id="name" name="name" required autoComplete="name" className="h-11" /></div>
      <div className="space-y-1.5"><Label htmlFor="phone">Mobile number *</Label><Input id="phone" name="phone" required inputMode="tel" autoComplete="tel-national" className="h-11" /></div>
      <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" className="h-11" /></div>
      <div className="space-y-1.5">
        <Label htmlFor="kind">What would you like? *</Label>
        <select id="kind" name="kind" defaultValue={KINDS.includes(defaultKind ?? "") ? defaultKind : "Bouquet"} className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm">
          {KINDS.map((k) => <option key={k}>{k}</option>)}
        </select>
      </div>
      <div className="space-y-1.5"><Label htmlFor="occasion">Occasion</Label><Input id="occasion" name="occasion" placeholder="Birthday, wedding, puja…" className="h-11" /></div>
      <div className="space-y-1.5"><Label htmlFor="budget">Budget</Label><Input id="budget" name="budget" placeholder="e.g. ₹3,000 – ₹5,000" className="h-11" /></div>
      <div className="space-y-1.5"><Label htmlFor="neededOn">Date needed</Label><Input id="neededOn" name="neededOn" type="date" min={today} className="h-11" /></div>
      <div className="space-y-1.5"><Label htmlFor="pincode">Delivery pincode</Label><Input id="pincode" name="pincode" inputMode="numeric" maxLength={6} className="h-11" /></div>
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor="details">Tell us about it *</Label>
        <Textarea id="details" name="details" required rows={5} maxLength={3000} placeholder="Colours, flowers you love, size, a reference photo link, venue details…" />
      </div>
      {/* Honeypot for bots — hidden from people and screen readers. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state.error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{state.error}</p>}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending} className="h-11 rounded-full px-8">{pending ? "Sending…" : "Send request"}</Button>
      </div>
    </form>
  );
}
