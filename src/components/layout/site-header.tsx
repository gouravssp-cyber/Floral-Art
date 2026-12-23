import Image from "next/image";
import Link from "next/link";
import { LayoutDashboard, Phone, User } from "lucide-react";
import { auth } from "@/lib/auth";
import { getContactInfo, getSetting } from "@/lib/settings";
import { isStaff, staffHome } from "@/lib/roles";
import { CartLink } from "@/components/cart/cart-link";
import { WishlistLink } from "@/components/wishlist/wishlist-link";
import { PincodeDialog } from "@/components/shop/pincode-dialog";
import { getFestive } from "@/components/festive/festive-effects";
import { HollySprig, LogoHat } from "@/components/festive/festive-decor";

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
  const [session, cutoff, contact, festive] = await Promise.all([auth(), getSetting("sameDayCutoff"), getContactInfo(), getFestive()]);
  const staff = isStaff(session?.user?.role);
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-line">
      <div className="bg-primary px-4 py-1.5 text-xs tracking-wide text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 md:justify-between">
          <span className="inline-flex items-center gap-2">
            {festive.active && <HollySprig />}
            Same-day delivery across Delhi NCR on orders placed before {cutoffLabel(cutoff)}
            {festive.active && <HollySprig flip />}
          </span>
          {contact.phoneHref && (
            <a href={contact.phoneHref} className="hidden items-center gap-1 hover:underline md:inline-flex">
              <Phone className="size-3.5" aria-hidden /> {contact.phone}
            </a>
          )}
        </div>
      </div>

      {/* Phones: logo + account/wishlist/cart on the first row, full-width search below. */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 md:flex-nowrap md:py-3">
        <Link href="/" aria-label="Floral Art home" className="relative shrink-0">
          {festive.active && <LogoHat />}
          <Image src="/brand/logo.jpg" alt="Floral Art — Flowers & Decor" width={160} height={62} priority className="h-9 w-auto md:h-11" />
        </Link>

        <div className="hidden md:block">
          <PincodeDialog />
        </div>

        <form action="/search" className="order-last w-full md:order-none md:w-auto md:flex-1">
          <label htmlFor="q" className="sr-only">Search flowers</label>
          <input
            id="q"
            name="q"
            type="search"
            placeholder="Search roses, lilies, bouquets…"
            className="w-full rounded-full border border-line bg-surface px-4 py-2 text-sm placeholder:text-muted-foreground focus:bg-white"
          />
        </form>

        <nav aria-label="Account" className="ml-auto flex items-center gap-1 text-sm sm:gap-3 md:ml-0">
          {staff ? (
            // Staff/admin never shop: no account or cart, just a way back to their panel.
            <Link href={staffHome(session!.user.role)} className="flex flex-col items-center text-xs text-primary hover:underline">
              <LayoutDashboard className="size-5" aria-hidden /> Admin panel
            </Link>
          ) : (
            <>
              <Link href="/account" className="flex min-h-11 min-w-11 flex-col items-center justify-center px-1 text-[11px] hover:text-primary sm:text-xs">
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
