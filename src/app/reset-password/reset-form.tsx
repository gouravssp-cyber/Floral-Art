"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { resetPasswordAction, type LoginState } from "../login/actions";
import { ErrorText, PasswordInput } from "../login/login-form";

export function ResetForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(resetPasswordAction, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />
      <div className="space-y-1.5">
        <Label htmlFor="password">New password</Label>
        <PasswordInput id="password" autoComplete="new-password" />
        <p className="text-xs text-muted-foreground">At least 8 characters, with a letter and a number.</p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirm">Confirm new password</Label>
        <PasswordInput id="confirm" autoComplete="new-password" />
      </div>
      <ErrorText state={state} />
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-full text-base">{pending ? "Saving…" : "Save password & sign in"}</Button>
    </form>
  );
}
