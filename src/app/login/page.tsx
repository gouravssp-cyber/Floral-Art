import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in or create an account",
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  Verification: "That sign-in link has expired or was already used. Please request a new one.",
  Configuration: "Sign-in is temporarily unavailable. Please try again shortly.",
};

type Props = { searchParams: Promise<{ callbackUrl?: string; error?: string; mode?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { callbackUrl, error, mode } = await searchParams;
  const session = await auth();
  if (session?.user) redirect(callbackUrl?.startsWith("/") ? callbackUrl : "/account");

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-12 md:py-16">
      <div className="rounded-card border border-border bg-card p-6 shadow-sm md:p-8">
        <p className="text-center text-xs tracking-[0.3em] text-muted-foreground">FLORAL ART</p>
        <h1 className="mt-2 text-center text-4xl text-primary">Welcome</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">Sign in to track orders, save addresses and check out faster.</p>
        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {ERRORS[error] ?? "Something went wrong. Please try again."}
          </p>
        )}
        <div className="mt-6">
          <LoginForm callbackUrl={callbackUrl} initialMode={mode === "signup" ? "signup" : "signin"} />
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing you agree to our <Link href="/terms" className="underline hover:text-primary">Terms</Link> and{" "}
          <Link href="/privacy" className="underline hover:text-primary">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
