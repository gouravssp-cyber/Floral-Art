"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addTeamMember, updateTeamMember, type TeamState } from "./actions";

const ROLE_HELP: Record<string, string> = {
  ADMIN: "Admin — everything, incl. settings, refunds, team",
  STAFF: "Staff — orders & products",
  DELIVERY: "Delivery — rider page only",
  SEO: "SEO — website content only",
};
const input = "h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm";

function useToast(s: TeamState, onOk?: () => void) {
  useEffect(() => {
    if (s.ok) {
      toast.success(s.ok);
      onOk?.();
    }
    if (s.error) toast.error(s.error);
  }, [s, onOk]);
}

export function AddMember() {
  const [state, action, pending] = useActionState(addTeamMember, {});
  const ref = useRef<HTMLFormElement>(null);
  useToast(state, () => ref.current?.reset());
  return (
    <form ref={ref} action={action} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_12rem_1fr_auto]">
      <div><label htmlFor="t-name" className="mb-1 block text-xs font-medium text-muted-foreground">Name</label><input id="t-name" name="name" required className={input} /></div>
      <div><label htmlFor="t-email" className="mb-1 block text-xs font-medium text-muted-foreground">Email</label><input id="t-email" name="email" type="email" required className={input} /></div>
      <div>
        <label htmlFor="t-role" className="mb-1 block text-xs font-medium text-muted-foreground">Role</label>
        <select id="t-role" name="role" defaultValue="DELIVERY" className={input}>
          {Object.entries(ROLE_HELP).map(([r, h]) => <option key={r} value={r}>{h}</option>)}
        </select>
      </div>
      <div><label htmlFor="t-pass" className="mb-1 block text-xs font-medium text-muted-foreground">Password (min 8)</label><input id="t-pass" name="password" type="password" autoComplete="new-password" required minLength={8} className={input} /></div>
      <div className="flex items-end"><Button type="submit" disabled={pending} className="w-full">Add</Button></div>
    </form>
  );
}

export function EditMember({ id, role, isMe }: { id: string; role: string; isMe: boolean }) {
  const [state, action, pending] = useActionState(updateTeamMember, {});
  useToast(state);
  return (
    <form
      action={action}
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        const r = (e.currentTarget.elements.namedItem("role") as HTMLSelectElement).value;
        if (r === "REMOVE" && !confirm("Remove this person's access to the admin panel?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <label className="sr-only" htmlFor={`role-${id}`}>Role</label>
      <select id={`role-${id}`} name="role" defaultValue={role} className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm">
        {Object.keys(ROLE_HELP).map((r) => <option key={r} value={r}>{r}</option>)}
        {!isMe && <option value="REMOVE">Remove access</option>}
      </select>
      <label className="sr-only" htmlFor={`pw-${id}`}>New password</label>
      <input id={`pw-${id}`} name="password" type="password" autoComplete="new-password" placeholder="New password (optional)" className="h-8 w-48 rounded-lg border border-input bg-transparent px-2 text-sm" />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>Save</Button>
    </form>
  );
}
