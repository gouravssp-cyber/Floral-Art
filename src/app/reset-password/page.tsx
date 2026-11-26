import type { Metadata } from "next";
import Link from "next/link";
import { isResetTokenValid } from "@/lib/passwords";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ token?: string }> };

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;
  const valid = !!token && /^[a-f0-9]{64}$/.test(token) && (await isResetTokenValid(token));

  return (
    <div className="mx-auto max-w-md px-4 py-12 md:py-16">
      <div className="rounded-card border border-border bg-card p-6 shadow-sm md:p-8">
        <h1 className="text-center text-4xl text-primary">New password</h1>
        {valid ? (
          <>
            <p className="mt-2 text-center text-sm text-muted-foreground">Choose a new password for your Floral Art account.</p>
            <div className="mt-6"><ResetForm token={token!} /></div>
          </>
        ) : (
          <div className="mt-4 space-y-4 text-center">
            <p className="text-sm text-muted-foreground">This reset link has expired or was already used.</p>
            <Link href="/forgot-password" className="inline-block rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground hover:bg-primary-hover">Request a new link</Link>
          </div>
        )}
      </div>
    </div>
  );
}
