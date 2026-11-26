"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { requestSignInLink, signInWithPassword, signUp, type LoginState } from "./actions";

type Mode = "signin" | "signup" | "link";

/** Customer sign-in / sign-up. Staff use a separate login (not linked from here). */
export function LoginForm({ callbackUrl, initialMode = "signin" }: { callbackUrl?: string; initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  return (
    <div className="space-y-5">
      {mode !== "link" && (
        <div role="tablist" aria-label="Account" className="grid grid-cols-2 rounded-full bg-muted p-1 text-sm">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={cn("rounded-full py-2", mode === m ? "bg-card font-medium shadow-sm" : "text-muted-foreground")}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      )}
      {mode === "signin" && <SignInForm callbackUrl={callbackUrl} />}
      {mode === "signup" && <SignUpForm callbackUrl={callbackUrl} />}
      {mode === "link" && <LinkForm callbackUrl={callbackUrl} />}

      <div className="relative text-center text-xs text-muted-foreground">
        <span className="absolute inset-x-0 top-1/2 h-px bg-border" aria-hidden />
        <span className="relative bg-card px-3">or</span>
      </div>
      {mode === "link" ? (
        <button type="button" onClick={() => setMode("signin")} className="w-full text-sm font-medium text-primary hover:underline">
          Sign in with a password instead
        </button>
      ) : (
        <Button type="button" variant="outline" onClick={() => setMode("link")} className="h-11 w-full rounded-full">
          <Mail className="mr-2 size-4" aria-hidden /> Email me a sign-in link instead
        </Button>
      )}
    </div>
  );
}

function ErrorText({ state }: { state: LoginState }) {
  if (state.error) return <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>;
  if (state.ok) return <p role="status" className="rounded-lg bg-secondary px-3 py-2 text-sm">{state.ok}</p>;
  return null;
}

function PasswordInput({ id, autoComplete }: { id: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} name={id === "confirm" ? "confirm" : "password"} type={show ? "text" : "password"} autoComplete={autoComplete} required className="h-11 pr-11" />
      <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function EmailField() {
  return (
    <div className="space-y-1.5">
      <Label htmlFor="email">Email address</Label>
      <Input id="email" name="email" type="email" autoComplete="email" inputMode="email" required placeholder="you@example.com" className="h-11" />
    </div>
  );
}

function SignInForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signInWithPassword, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <EmailField />
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
        </div>
        <PasswordInput id="password" autoComplete="current-password" />
      </div>
      <ErrorText state={state} />
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-full text-base">{pending ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}

function SignUpForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(signUp, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <div className="space-y-1.5">
        <Label htmlFor="name">Your name</Label>
        <Input id="name" name="name" autoComplete="name" required className="h-11" />
      </div>
      <EmailField />
      <div className="space-y-1.5">
        <Label htmlFor="password">Create a password</Label>
        <PasswordInput id="password" autoComplete="new-password" />
        <p className="text-xs text-muted-foreground">At least 8 characters, with a letter and a number.</p>
      </div>
      <ErrorText state={state} />
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-full text-base">{pending ? "Creating account…" : "Create account"}</Button>
    </form>
  );
}

function LinkForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(requestSignInLink, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <EmailField />
      <ErrorText state={state} />
      <Button type="submit" disabled={pending} className="h-11 w-full rounded-full text-base">
        <Mail className="mr-2 size-4" aria-hidden /> {pending ? "Sending link…" : "Email me a sign-in link"}
      </Button>
    </form>
  );
}

export { PasswordInput, ErrorText };
