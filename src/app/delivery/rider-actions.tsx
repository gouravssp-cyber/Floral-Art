"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { riderUpdate, type RiderState } from "./actions";

export function RiderActions({ orderId, status }: { orderId: string; status: string }) {
  const [state, action, pending] = useActionState<RiderState, FormData>(riderUpdate, {});
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);

  if (status === "PREPARING") {
    return (
      <form action={action}>
        <input type="hidden" name="orderId" value={orderId} />
        {/* Value in a hidden field — the UI Button doesn't submit its own name/value. */}
        <input type="hidden" name="to" value="OUT_FOR_DELIVERY" />
        <Button type="submit" disabled={pending} className="h-11 w-full">Start delivery</Button>
      </form>
    );
  }
  if (status === "OUT_FOR_DELIVERY") {
    return confirming ? (
      <form action={action} className="space-y-2">
        <input type="hidden" name="orderId" value={orderId} />
        <input type="hidden" name="to" value="DELIVERED" />
        <label htmlFor={`rb-${orderId}`} className="text-sm font-medium">Received by (optional)</label>
        <input id={`rb-${orderId}`} name="receivedBy" maxLength={80} placeholder="e.g. Recipient / security guard" className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm" />
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="h-11 flex-1" onClick={() => setConfirming(false)}>Back</Button>
          <Button type="submit" disabled={pending} className="h-11 flex-1">Confirm delivered</Button>
        </div>
      </form>
    ) : (
      <Button type="button" className="h-11 w-full" onClick={() => setConfirming(true)}>Mark delivered</Button>
    );
  }
  if (status === "DELIVERED") return <p className="text-center text-sm font-medium text-success">Delivered ✓</p>;
  return <p className="text-center text-sm text-muted-foreground">Being prepared at the shop</p>;
}
