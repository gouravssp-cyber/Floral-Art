import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Building2, CalendarCheck, Leaf, Receipt, Truck, Users } from "lucide-react";
import { ContactButtons } from "@/components/shop/contact-buttons";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { getContactInfo } from "@/lib/settings";

const baseMetadata: Metadata = {
  title: "Wholesale Flowers in Delhi NCR — Florists, Hotels & Events",
  description: "Buy fresh flowers wholesale from Floral Art: roses, lilies, orchids, hydrangeas and more for florists, hotels, decorators and corporate clients across Delhi, Gurugram and Noida.",
  alternates: { canonical: "/wholesale" },
};

export const dynamic = "force-dynamic";

export default async function WholesalePage() {
  const [contact, stems] = await Promise.all([
    getContactInfo(),
    db.product.findMany({
      where: { isActive: true, category: { slug: "fresh-flowers" } },
      orderBy: { name: "asc" },
      select: { slug: true, name: true, variants: { where: { isActive: true }, orderBy: { priceRetail: "asc" }, take: 1, select: { name: true, priceRetail: true } } },
    }),
  ]);

  return (
    <div className="pb-14">
      <section className="relative overflow-hidden bg-ink text-white">
        <Image src="/images/demo/band-wholesale.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
          <p className="text-xs tracking-[0.35em] text-white/80">WHOLESALE</p>
          <h1 className="mt-3 max-w-2xl text-4xl leading-tight md:text-6xl">Fresh flowers in bulk, every morning</h1>
          <p className="mt-4 max-w-xl text-white/85">
            Floral Art supplies florists, decorators, hotels, restaurants and offices across Delhi NCR with fresh stems at wholesale rates — from a single box to full event volumes.
          </p>
          <div className="mt-8"><ContactButtons contact={contact} message="Hi Floral Art, I'd like wholesale flower prices." /></div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4">
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Leaf, title: "Fresh every morning", text: "Stems sourced daily so they last longer for your customers and events." },
            { icon: Receipt, title: "GST invoices", text: "Proper tax invoices with your GSTIN so you can claim input credit." },
            { icon: Truck, title: "Delivered to you", text: "Our own delivery team across Delhi, Gurugram and Noida — early-morning drops available." },
            { icon: Users, title: "Florists & decorators", text: "Volume pricing for regular buyers, with priority stock on peak days." },
            { icon: Building2, title: "Hotels & offices", text: "Weekly lobby and reception arrangements on contract." },
            { icon: CalendarCheck, title: "Weddings & events", text: "Bulk orders and full decor for mandaps, entrances and stages." },
          ].map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-card border border-border bg-card p-5">
              <Icon className="size-6 text-primary" aria-hidden />
              <h2 className="mt-3 font-sans text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>

        <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <h2 className="text-3xl">Today&apos;s flower price list</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Retail prices per stem or bunch, inclusive of GST. Wholesale rates are lower and depend on quantity — message us for today&apos;s rates and availability.
            </p>
            <div className="mt-4 overflow-hidden rounded-card border border-border bg-card">
              <table className="w-full text-sm">
                <thead className="bg-muted text-left text-muted-foreground">
                  <tr><th className="px-4 py-2.5 font-medium">Flower</th><th className="px-4 py-2.5 font-medium">Unit</th><th className="px-4 py-2.5 text-right font-medium">Retail price</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stems.filter((s) => s.variants[0]).map((s) => (
                    <tr key={s.slug}>
                      <td className="px-4 py-2.5"><Link href={`/product/${s.slug}`} className="hover:text-primary">{s.name}</Link></td>
                      <td className="px-4 py-2.5 text-muted-foreground">{s.variants[0].name}</td>
                      <td className="px-4 py-2.5 text-right font-medium">{formatINR(s.variants[0].priceRetail)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="h-fit space-y-4 rounded-card border border-border bg-surface p-6">
            <h2 className="font-sans text-xl font-semibold">How to buy wholesale</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
              <li>Message or call us with the flowers, quantities and delivery date you need.</li>
              <li>Share your business name and GSTIN for a tax invoice.</li>
              <li>We confirm today&apos;s rate and availability, and deliver on time.</li>
            </ol>
            <ContactButtons contact={contact} message="Hi Floral Art, I'd like wholesale flower prices." />
            {contact.email && <p className="text-sm text-muted-foreground">Or email <a href={`mailto:${contact.email}`} className="text-primary underline">{contact.email}</a></p>}
          </aside>
        </section>
      </div>
    </div>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/wholesale", baseMetadata);
