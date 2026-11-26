"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { assignRider, refundOrderAction, saveOrderNotes, updateOrderStatus, type ActionState } from "../actions";

const LABELS: Record<string, string> = {
  CONFIRMED: "Confirm order",
  PREPARING: "Mark preparing",
  OUT_FOR_DELIVERY: "Mark out for delivery",
  DELIVERED: "Mark delivered",
  CANCELLED: "Cancel order",
};

function useToast(state: ActionState) {
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);
}

export function StatusForm({ orderId, next }: { orderId: string; next: string[] }) {
  const [state, action, pending] = useActionState(updateOrderStatus, {});
  useToast(state);
  const options = next.filter((s) => s in LABELS);

  if (options.length === 0) return <p className="text-sm text-muted-foreground">No further status changes for this order.</p>;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <label htmlFor="note" className="text-sm font-medium">Note (optional)</label>
      <input id="note" name="note" maxLength={300} placeholder="e.g. Delivered to security desk" className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm" />
      <div className="flex flex-wrap gap-2">
        {options.map((s) => (
          <Button
            key={s}
            type="submit"
            name="to"
            value={s}
            disabled={pending}
            variant={s === "CANCELLED" ? "destructive" : "default"}
            onClick={(e) => {
              if (s === "CANCELLED" && !confirm("Cancel this order? Paid orders will need a refund from Razorpay.")) e.preventDefault();
            }}
          >
            {LABELS[s]}
          </Button>
        ))}
      </div>
    </form>
  );
}

export function RefundForm({ orderId, paid }: { orderId: string; paid: number }) {
  const [state, action, pending] = useActionState(refundOrderAction, {});
  useToast(state);
  return (
    <form
      action={action}
      className="space-y-2"
      onSubmit={(e) => {
        if (!confirm("Send this refund to the customer through Razorpay? This can't be undone.")) e.preventDefault();
      }}
    >
      <input type="hidden" name="orderId" value={orderId} />
      <label htmlFor="amount" className="text-sm font-medium">Amount (₹) — leave empty for a full refund of ₹{(paid / 100).toLocaleString("en-IN")}</label>
      <input id="amount" name="amount" inputMode="decimal" placeholder={(paid / 100).toString()} className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm" />
      <input name="note" maxLength={300} placeholder="Reason (optional)" aria-label="Refund reason" className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm" />
      <Button type="submit" variant="destructive" disabled={pending} className="w-full">{pending ? "Refunding…" : "Refund via Razorpay"}</Button>
    </form>
  );
}

export function AssignForm({ orderId, current, riders }: { orderId: string; current: string | null; riders: { id: string; label: string }[] }) {
  const [state, action, pending] = useActionState(assignRider, {});
  useToast(state);
  if (riders.length === 0) {
    return <p className="text-sm text-muted-foreground">No delivery staff yet. Add riders in Admin → Team.</p>;
  }
  return (
    <form action={action} className="flex gap-2">
      <input type="hidden" name="orderId" value={orderId} />
      <label htmlFor="riderId" className="sr-only">Delivery person</label>
      <select id="riderId" name="riderId" defaultValue={current ?? ""} className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-transparent px-2 text-sm">
        <option value="">Not assigned</option>
        {riders.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
      </select>
      <Button type="submit" size="sm" variant="outline" disabled={pending}>Save</Button>
    </form>
  );
}

export function NotesForm({ orderId, notes }: { orderId: string; notes: string }) {
  const [state, action, pending] = useActionState(saveOrderNotes, {});
  useToast(state);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="orderId" value={orderId} />
      <label htmlFor="notes" className="sr-only">Internal notes</label>
      <textarea id="notes" name="notes" defaultValue={notes} rows={3} maxLength={2000} placeholder="Internal notes (not shown to the customer)" className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm" />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>Save notes</Button>
    </form>
  );
}
