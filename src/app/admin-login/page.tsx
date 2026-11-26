import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { isStaff, staffHome } from "@/lib/roles";
import { AdminLoginForm } from "./admin-login-form";

export const metadata: Metadata = { title: "Staff sign in", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ callbackUrl?: string }> };

/** Back-office sign-in. Deliberately separate from the shop's /login (no shop header, staff accounts only). */
export default async function AdminLoginPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;
  const session = await auth();
  if (session?.user && isStaff(session.user.role)) redirect(staffHome(session.user.role));

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-10">
      <div className="w-full max-w-sm overflow-hidden rounded-card bg-card shadow-xl">
        <div className="flex flex-col items-center gap-2 bg-primary px-6 py-6 text-primary-foreground">
          <span className="rounded-lg bg-white px-3 py-1.5">
            <Image src="/brand/logo.jpg" alt="Floral Art" width={130} height={50} className="h-9 w-auto" priority />
          </span>
          <p className="flex items-center gap-1.5 text-xs tracking-[0.25em]"><ShieldCheck className="size-4" aria-hidden /> STAFF &amp; ADMIN</p>
        </div>
        <div className="space-y-4 p-6">
          <h1 className="font-sans text-xl font-semibold">Sign in to the admin panel</h1>
          {session?.user && !isStaff(session.user.role) && (
            <p className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
              You&apos;re signed in as a customer. Customer accounts can&apos;t open the admin panel.
            </p>
          )}
          <AdminLoginForm callbackUrl={callbackUrl} />
          <p className="text-center text-xs text-muted-foreground">For Floral Art staff only. Customers sign in on the shop.</p>
        </div>
      </div>
    </div>
  );
}
