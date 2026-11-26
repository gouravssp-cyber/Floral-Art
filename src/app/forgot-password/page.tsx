import type { Metadata } from "next";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 md:py-16">
      <div className="rounded-card border border-border bg-card p-6 shadow-sm md:p-8">
        <h1 className="text-center text-4xl text-primary">Forgot password?</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">Enter your account email and we&apos;ll send you a link to choose a new password.</p>
        <div className="mt-6"><ForgotForm /></div>
      </div>
    </div>
  );
}
