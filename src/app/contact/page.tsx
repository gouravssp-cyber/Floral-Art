import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { InfoPage } from "@/components/layout/info-page";
import { ContactButtons } from "@/components/shop/contact-buttons";
import { getContactInfo } from "@/lib/settings";

const baseMetadata: Metadata = {
  title: "Contact Us",
  description: "Contact Floral Art in Chattarpur, New Delhi and Sector 42, Gurugram. Call or WhatsApp for orders, wholesale flowers and event decor.",
  alternates: { canonical: "/contact" },
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const c = await getContactInfo();
  const map = (addr: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: c.name,
    telephone: c.phone || undefined,
    email: c.email || undefined,
    address: c.address ? { "@type": "PostalAddress", streetAddress: c.address, addressLocality: "New Delhi", addressCountry: "IN" } : undefined,
    areaServed: ["Delhi", "Gurugram", "Noida"],
  };

  return (
    <InfoPage eyebrow="GET IN TOUCH" title="Contact us" intro="Questions about an order, wholesale flowers or decor for an event? We're happy to help.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ContactButtons contact={c} message="Hi Floral Art, I have a question." />
      <div className="grid gap-4 sm:grid-cols-2">
        {c.address && (
          <div className="rounded-card border border-border bg-card p-5">
            <MapPin className="size-5 text-primary" aria-hidden />
            <h2 className="mt-2 font-sans font-semibold">Delhi (main shop)</h2>
            <p className="mt-1 text-sm text-muted-foreground">{c.address}</p>
            <a href={map(c.address)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-primary underline">Open in Google Maps</a>
          </div>
        )}
        {c.branch && (
          <div className="rounded-card border border-border bg-card p-5">
            <MapPin className="size-5 text-primary" aria-hidden />
            <h2 className="mt-2 font-sans font-semibold">Gurugram branch</h2>
            <p className="mt-1 text-sm text-muted-foreground">{c.branch}</p>
            <a href={map(c.branch)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-primary underline">Open in Google Maps</a>
          </div>
        )}
        <div className="rounded-card border border-border bg-card p-5">
          <Phone className="size-5 text-primary" aria-hidden />
          <h2 className="mt-2 font-sans font-semibold">Phone</h2>
          {c.phone && <p className="mt-1 text-sm"><a href={c.phoneHref} className="text-primary">{c.phone}</a> (mobile &amp; WhatsApp)</p>}
          {c.landline && <p className="text-sm text-muted-foreground">Landline: {c.landline}</p>}
        </div>
        <div className="rounded-card border border-border bg-card p-5">
          {c.email ? <Mail className="size-5 text-primary" aria-hidden /> : <Clock className="size-5 text-primary" aria-hidden />}
          <h2 className="mt-2 font-sans font-semibold">Email &amp; hours</h2>
          {c.email && <p className="mt-1 text-sm"><a href={`mailto:${c.email}`} className="text-primary">{c.email}</a></p>}
          <p className="text-sm text-muted-foreground">Open every day. Same-day orders until 2 PM.</p>
        </div>
      </div>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/contact", baseMetadata);
