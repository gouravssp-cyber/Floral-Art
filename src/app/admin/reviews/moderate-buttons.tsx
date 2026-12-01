"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { moderateReview, type ModState } from "./actions";

export function ModerateButtons({ id, status }: { id: string; status: string }) {
  const [state, action, pending] = useActionState<ModState, FormData>(moderateReview, {});
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);
  // One small form per choice with the status in a hidden field: the UI Button doesn't send its own
  // name/value with the form, so a button-carried value arrived empty ("Invalid action.").
  return (
    <div className="flex gap-2">
      {status !== "APPROVED" && (
        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value="APPROVED" />
          <Button type="submit" size="sm" disabled={pending}>Approve</Button>
        </form>
      )}
      {status !== "REJECTED" && (
        <form action={action}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value="REJECTED" />
          <Button type="submit" size="sm" variant="outline" disabled={pending}>Hide</Button>
        </form>
      )}
    </div>
  );
}
