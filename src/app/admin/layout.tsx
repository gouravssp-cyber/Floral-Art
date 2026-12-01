import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { auth, signOut } from "@/lib/auth";
import { isStaff, staffHome } from "@/lib/roles";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin | Floral Art" },
  robots: { index: false, follow: false },
};

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/admin-login" });
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Middleware also guards /admin; this is the server-side check.
  const session = await auth();
  if (!session?.user) redirect("/admin-login");
  // SEO staff get this layout too, but middleware keeps them inside /admin/seo.
  if (!["ADMIN", "STAFF", "SEO"].includes(session.user.role)) redirect(isStaff(session.user.role) ? staffHome(session.user.role) : "/");

  return (
    <div className="flex min-h-screen flex-col bg-muted/40">
      <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-border bg-card px-4 py-2.5">
        <Link href={session.user.role === "SEO" ? "/admin/seo" : "/admin"} className="flex items-center gap-3">
          <Image src="/brand/logo.jpg" alt="Floral Art" width={120} height={46} className="h-9 w-auto" />
          <span className="hidden rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground sm:inline">Admin</span>
        </Link>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground md:inline">{session.user.email} · {session.user.role}</span>
          <Link href="/" target="_blank" className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 hover:bg-accent">
            <ExternalLink className="size-4" aria-hidden /> <span className="hidden sm:inline">View store</span>
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 hover:bg-accent">
              <LogOut className="size-4" aria-hidden /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 p-4 md:flex-row md:gap-6 md:p-6">
        <aside className="md:w-52 md:shrink-0">
          <AdminNav role={session.user.role} />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
