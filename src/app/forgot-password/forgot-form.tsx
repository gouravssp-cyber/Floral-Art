"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPassword, type LoginState } from "../login/actions";
import { ErrorText } from "../login/login-form";

export function ForgotForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(forgotPassword, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email address</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className="h-11" />
      </div>
      <ErrorText state={state} />
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-full text-base">{pending ? "Sending…" : "Send reset link"}</Button>
      <p className="text-center text-sm"><Link href="/login" className="text-primary hover:underline">Back to sign in</Link></p>
    </form>
  );
}
