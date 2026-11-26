import Image from "next/image";
import Link from "next/link";
import { LayoutDashboard, Phone, User } from "lucide-react";
import { auth } from "@/lib/auth";
import { getContactInfo, getSetting } from "@/lib/settings";
import { isStaff, staffHome } from "@/lib/roles";
import { CartLink } from "@/components/cart/cart-link";
import { WishlistLink } from "@/components/wishlist/wishlist-link";
import { PincodeDialog } from "@/components/shop/pincode-dialog";

const NAV = [
  { label: "Same Day", href: "/shop/same-day" },
  { label: "Bouquets", href: "/shop/bouquets" },
  { label: "Arrangements", href: "/shop/arrangements" },
  { label: "Roses", href: "/shop/roses" },
  { label: "Lilies", href: "/shop/lilies" },
  { label: "Occasions", href: "/occasions" },
  { label: "Premium", href: "/shop/premium" },
  { label: "Fresh Stems", href: "/shop/flowers" },
  { label: "Lucky Bamboo", href: "/shop/lucky-bamboo" },
  { label: "Decor & Events", href: "/decor-events" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Offers", href: "/offers" },
  { label: "Custom Order", href: "/custom-order" },
];

function cutoffLabel(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-IN", { hour: "numeric", minute: m ? "2-digit" : undefined }).toUpperCase();
}

export async function SiteHeader() {
  const [session, cutoff, contact] = await Promise.all([auth(), getSetting("sameDayCutoff"), getContactInfo()]);
  const staff = isStaff(session?.user?.role);
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-line">
      <div className="bg-primary px-4 py-1.5 text-xs tracking-wide text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 md:justify-between">
          <span>Same-day delivery across Delhi NCR on orders placed before {cutoffLabel(cutoff)}</span>
          {contact.phoneHref && (
            <a href={contact.phoneHref} className="hidden items-center gap-1 hover:underline md:inline-flex">
              <Phone className="size-3.5" aria-hidden /> {contact.phone}
            </a>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center gap-4">
        <Link href="/" aria-label="Floral Art home" className="shrink-0">
          <Image src="/brand/logo.jpg" alt="Floral Art — Flowers & Decor" width={160} height={62} priority className="h-11 w-auto" />
        </Link>

        <div className="hidden md:block">
          <PincodeDialog />
        </div>

        <form action="/search" className="flex-1">
          <label htmlFor="q" className="sr-only">Search flowers</label>
          <input
            id="q"
            name="q"
            type="search"
            placeholder="Search roses, lilies, bouquets…"
            className="w-full rounded-full border border-line bg-surface px-4 py-2 text-sm placeholder:text-muted-foreground focus:bg-white"
          />
        </form>

        <nav aria-label="Account" className="flex items-center gap-4 text-sm">
          {staff ? (
            // Staff/admin never shop: no account or cart, just a way back to their panel.
            <Link href={staffHome(session!.user.role)} className="flex flex-col items-center text-xs text-primary hover:underline">
              <LayoutDashboard className="size-5" aria-hidden /> Admin panel
            </Link>
          ) : (
            <>
              <Link href="/account" className="hidden sm:flex flex-col items-center text-xs hover:text-primary">
                <User className="size-5" aria-hidden /> Account
              </Link>
              <WishlistLink />
              <CartLink />
            </>
          )}
        </nav>
      </div>

      <nav aria-label="Categories" className="border-t border-line">
        <ul className="mx-auto max-w-7xl px-4 flex gap-6 overflow-x-auto no-scrollbar text-sm whitespace-nowrap">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className="block py-2.5 hover:text-primary">{n.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
