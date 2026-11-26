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
  return (
    <form action={action} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      {status !== "APPROVED" && <Button type="submit" name="status" value="APPROVED" size="sm" disabled={pending}>Approve</Button>}
      {status !== "REJECTED" && <Button type="submit" name="status" value="REJECTED" size="sm" variant="outline" disabled={pending}>Hide</Button>}
    </form>
  );
}
