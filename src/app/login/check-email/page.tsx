import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Check your email",
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ email?: string }> };

export default async function CheckEmailPage({ searchParams }: Props) {
  const { email } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-14 md:py-20">
      <div className="rounded-card border border-border bg-card p-6 text-center shadow-sm md:p-8">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-primary">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <h1 className="mt-4 text-3xl text-primary">Check your email</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          We&apos;ve sent a sign-in link{email ? (<> to <strong className="text-foreground">{email}</strong></>) : null}.
          Tap the link in the email to continue. It expires in 24 hours.
        </p>
        <p className="mt-4 text-xs text-muted-foreground">Can&apos;t find it? Check your spam or promotions folder.</p>
        <Link href="/login" className="mt-6 inline-block text-sm font-medium text-primary hover:underline">
          Use a different email
        </Link>
      </div>
    </div>
  );
}
