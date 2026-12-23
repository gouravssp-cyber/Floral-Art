import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { OCCASIONS } from "@/lib/collections";
import { getContactInfo } from "@/lib/settings";
import { getFestive } from "@/components/festive/festive-effects";
import { FooterFestiveBand } from "@/components/festive/festive-decor";

const SHOP: [string, string][] = [
  ["Same-day delivery", "/shop/same-day"],
  ["Bouquets", "/shop/bouquets"],
  ["Arrangements", "/shop/arrangements"],
  ["Roses", "/shop/roses"],
  ["Lilies", "/shop/lilies"],
  ["Premium", "/shop/premium"],
  ["Fresh stems", "/shop/flowers"],
  ["Lucky bamboo", "/shop/lucky-bamboo"],
];

const HELP: [string, string][] = [
  ["My account", "/account"],
  ["My orders", "/account/orders"],
  ["Track order", "/track-order"],
  ["Wishlist", "/wishlist"],
  ["FAQ", "/faq"],
  ["Contact us", "/contact"],
  ["About us", "/about"],
];

const MORE: [string, string][] = [
  ["Offers & deals", "/offers"],
  ["Custom order", "/custom-order"],
  ["Customer reviews", "/reviews"],
  ["Wholesale", "/wholesale"],
  ["Decor & events", "/decor-events"],
  ["Shipping policy", "/delivery-information"],
  ["Return & refund policy", "/refund-policy"],
];

const AREAS = ["Delhi", "South Delhi", "Chattarpur", "Gurugram", "Noida"];

export async function SiteFooter() {
  const [c, festive] = await Promise.all([getContactInfo(), getFestive()]);
  return (
    <footer className="mt-16 border-t border-line bg-surface text-sm">
      {festive.active && <FooterFestiveBand />}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <Image src="/brand/logo.jpg" alt="Floral Art — Flowers & Decor" width={170} height={66} className="h-12 w-auto rounded" />
          <p className="max-w-xs text-muted-foreground">Fresh flowers, bouquets and floral decor — retail and wholesale across Delhi NCR.</p>
          <ul className="space-y-2 text-muted-foreground">
            {c.phone && (
              <li className="flex items-center gap-2"><Phone className="size-4 text-primary" aria-hidden /><a href={c.phoneHref} className="hover:text-primary">{c.phone}</a></li>
            )}
            {c.email && (
              <li className="flex items-center gap-2"><Mail className="size-4 text-primary" aria-hidden /><a href={`mailto:${c.email}`} className="hover:text-primary">{c.email}</a></li>
            )}
            {c.address && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />{c.address}</li>}
            {c.branch && <li className="flex gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />{c.branch}</li>}
          </ul>
        </div>
        <FooterCol title="Shop" links={SHOP} />
        <FooterCol title="Occasions" links={OCCASIONS.map((o) => [o.heading ?? o.title, `/occasions/${o.slug}`])} />
        <FooterCol title="Help" links={HELP} />
        <FooterCol title="More" links={MORE} />
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-7xl px-4 py-3 text-xs text-muted-foreground">
          Flower delivery in {AREAS.join(" · ")}
        </p>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Floral Art. All rights reserved.</p>
          <nav aria-label="Legal" className="flex gap-4">
            <Link href="/terms" className="hover:text-primary">Terms</Link>
            <Link href="/privacy" className="hover:text-primary">Privacy</Link>
            <Link href="/refund-policy" className="hover:text-primary">Returns &amp; refunds</Link>
          </nav>
          <p>Secure payments by Razorpay · UPI · Cards · Netbanking</p>
        </div>
        <p className="mx-auto max-w-7xl px-4 pb-4 text-center text-[13px] text-muted-foreground">
          Design and Managed by{" "}
          <a href="https://www.sspsoftproindia.com/" target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-primary">
            SSP Softpro India PVT LTD
          </a>
        </p>
      </div>

      {c.whatsappHref && (
        <a
          href={`${c.whatsappHref}?text=${encodeURIComponent("Hi Floral Art, I'd like to order flowers.")}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Floral Art on WhatsApp"
          className="fixed bottom-5 right-5 z-40 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg transition hover:scale-105"
        >
          <MessageCircle className="size-7" aria-hidden />
        </a>
      )}
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <p className="mb-3 font-medium">{title}</p>
      <ul className="space-y-2 text-muted-foreground">
        {links.map(([label, href]) => (
          <li key={href}><Link href={href} className="hover:text-primary">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
