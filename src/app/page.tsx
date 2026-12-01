import Image from "next/image";
import Link from "next/link";
import { Flower2, Leaf, ShieldCheck, Truck } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getContactInfo } from "@/lib/settings";
import { FAQS, faqJsonLd } from "@/lib/faqs";
import { CategoryIcon } from "@/components/shop/category-icon";
import { HeroCarousel } from "@/components/shop/hero-carousel";
import { ProductCard, ProductFeatureCard, TONE_CYCLE, type CardTone } from "@/components/shop/product-card";
import { auth } from "@/lib/auth";
import { isStaff } from "@/lib/roles";
import { SITE_URL } from "@/lib/site";
import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";

const FEATURE_TONES: CardTone[] = ["ink", "blush", "sage", "olive"];
import { ProductCarousel } from "@/components/shop/product-carousel";
import { getProductCards } from "@/lib/catalog";
import { DEMO_CATEGORIES, DEMO_HERO_SLIDES, DEMO_IMAGES, DEMO_OCCASIONS } from "@/lib/demo-products";

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/", { alternates: { canonical: "/" } });

// Reads products from the database on every request (admin changes show immediately).
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [session, contact, bestsellers, premium, sameDay, arrangements, stems, bamboo] = await Promise.all([
    auth(),
    getContactInfo(),
    getProductCards({ tag: "bestseller", take: 3 }),
    getProductCards({ tag: "premium", categorySlug: "bouquets", take: 1 }),
    getProductCards({ tag: "same-day", take: 8 }),
    getProductCards({ categorySlug: "arrangements", take: 10 }),
    getProductCards({ categorySlug: "fresh-flowers", take: 14 }),
    getProductCards({ categorySlug: "lucky-bamboo", take: 6 }),
  ]);
  const staff = isStaff(session?.user?.role);
  const featured = [...premium, ...bestsellers].filter((p, i, all) => all.findIndex((x) => x.slug === p.slug) === i).slice(0, 4);

  // Who we are, for search engines and AI assistants (business details come from Admin → Settings).
  const orgLd = [
    {
      "@context": "https://schema.org",
      "@type": "Florist",
      "@id": `${SITE_URL}/#business`,
      name: contact.name,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/logo.jpg`,
      image: `${SITE_URL}/images/products/decor-floral-mandap.jpg`,
      description: "Florist in Delhi NCR for fresh flowers, bouquets, arrangements, lucky bamboo, wholesale flowers and event decor, with same-day delivery.",
      telephone: contact.phone || undefined,
      email: contact.email || undefined,
      address: contact.address ? { "@type": "PostalAddress", streetAddress: contact.address, addressLocality: "New Delhi", addressRegion: "Delhi", addressCountry: "IN" } : undefined,
      areaServed: ["Delhi", "Gurugram", "Noida"],
      priceRange: "₹₹",
      currenciesAccepted: "INR",
      paymentAccepted: "UPI, Credit Card, Debit Card, Netbanking, Cash on Delivery",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: contact.name,
      url: SITE_URL,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#business` },
      potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/search?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd).replace(/</g, "\\u003c") }} />
      <ul className="flex gap-4 overflow-x-auto no-scrollbar py-6 md:justify-between" aria-label="Shop by category">
        {DEMO_CATEGORIES.map((c) => (
          <li key={c.label}>
            <CategoryIcon {...c} />
          </li>
        ))}
      </ul>

      <h1 className="sr-only">Floral Art — fresh flowers, bouquets and decor delivered across Delhi NCR</h1>
      <HeroCarousel slides={DEMO_HERO_SLIDES} />

      <ul className="mt-4 grid grid-cols-2 gap-2 rounded-card border border-border bg-card p-3 text-sm md:grid-cols-4" aria-label="Why Floral Art">
        {[
          { icon: Truck, title: "Same-day delivery", text: "Order by 2 PM, Delhi & Gurugram" },
          { icon: Leaf, title: "Fresh every morning", text: "Flowers bought daily" },
          { icon: Flower2, title: "Made by our florists", text: "Every photo is our own work" },
          { icon: ShieldCheck, title: "Secure payment", text: "UPI, cards & netbanking" },
        ].map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3 p-2">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-primary"><Icon className="size-5" aria-hidden /></span>
            <span><span className="block font-medium">{title}</span><span className="block text-xs text-muted-foreground">{text}</span></span>
          </li>
        ))}
      </ul>

      <section className="py-10">
        <h2 className="text-3xl">Flowers for every occasion</h2>
        <ul className="mt-6 grid grid-cols-3 md:grid-cols-6 gap-3 md:gap-4">
          {DEMO_OCCASIONS.map((o) => (
            <li key={o.key}>
              <Link href={`/occasions/${o.key}`} className="group block text-center">
                <span className="relative block aspect-square overflow-hidden rounded-card">
                  <Image src={o.image} alt="" fill sizes="(max-width: 768px) 33vw, 200px" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                </span>
                <span className="mt-2 block text-sm">{o.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {featured.length > 0 && (
        <section className="py-8" aria-labelledby="signature-title">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] text-muted-foreground">SIGNATURE COLLECTION</p>
              <h2 id="signature-title" className="text-3xl md:text-4xl">Loved by our customers</h2>
            </div>
            <Link href="/shop/bestsellers" className="shrink-0 rounded-full border border-border px-4 py-1.5 text-sm font-medium text-primary hover:border-primary">View all</Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {featured.map((p, i) => (
              <ProductFeatureCard
                key={p.slug}
                p={p}
                staff={staff}
                tone={FEATURE_TONES[i % FEATURE_TONES.length]}
                imageSide={i % 2 === 0 ? "right" : "left"}
                eyebrow={p.badge === "Premium" ? "Premium bouquet" : "Flower collection"}
              />
            ))}
          </div>
        </section>
      )}

      {sameDay.length > 0 && (
        <section className="py-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs tracking-[0.3em] text-muted-foreground">ORDER BY 2 PM</p>
              <h2 className="text-3xl md:text-4xl">Same-day delivery</h2>
            </div>
            <Link href="/shop/same-day" className="shrink-0 rounded-full border border-border px-4 py-1.5 text-sm font-medium text-primary hover:border-primary">View all</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
            {sameDay.map((p, i) => <ProductCard key={p.slug} p={p} staff={staff} tone={TONE_CYCLE[i % TONE_CYCLE.length]} arch={i % 4 === 1} />)}
          </div>
        </section>
      )}

      {arrangements.length > 0 && (
        <ProductCarousel eyebrow="IN VASES, BOWLS & BOXES" title="Arrangements" viewAllHref="/shop/arrangements" products={arrangements} staff={staff} arch />
      )}

      <section className="grid gap-4 py-8 md:grid-cols-2">
        <PromoBand image={DEMO_IMAGES.decor} eyebrow="DECOR & EVENTS" title="Weddings, pujas & celebrations" cta="See our decor" href="/decor-events" />
        <PromoBand image={DEMO_IMAGES.wholesale} eyebrow="WHOLESALE" title="Bulk flowers for florists, hotels & events" cta="Get wholesale prices" href="/wholesale" />
      </section>

      {stems.length > 0 && <ProductCarousel eyebrow="BY THE STEM OR BUNCH" title="Fresh stems" viewAllHref="/shop/flowers" products={stems} tone="ivory" staff={staff} />}

      <section className="grid items-center gap-8 py-12 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">
          {STORY_IMAGES.map((src, i) => (
            <span key={src} className={`relative overflow-hidden rounded-card ${i === 0 ? "row-span-2 aspect-[3/5]" : "aspect-square"}`}>
              <Image src={src} alt="" fill sizes="(max-width: 768px) 50vw, 320px" className="object-cover" />
            </span>
          ))}
        </div>
        <div>
          <p className="text-xs tracking-[0.3em] text-muted-foreground">OUR STORY</p>
          <h2 className="mt-2 text-4xl text-primary">Flowers &amp; decor from Chattarpur to Gurugram</h2>
          <p className="mt-4 text-muted-foreground">
            Floral Art is a fresh-flower studio and wholesaler with shops in Chattarpur, New Delhi and Sector 42, Gurugram. Every bouquet you see here is
            arranged by hand by our own florists, and delivered by our own team.
          </p>
          <p className="mt-3 text-muted-foreground">
            From a single stem to a full wedding mandap, we bring the same care — fresh flowers bought every morning, thoughtful design and on-time delivery.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/about" className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover">About us</Link>
            <Link href="/decor-events" className="rounded-full border border-border px-6 py-3 text-sm font-medium hover:border-primary">See our decor work</Link>
          </div>
        </div>
      </section>

      {bamboo.length > 0 && <ProductCarousel eyebrow="EASY-CARE GIFTS" title="Lucky bamboo" viewAllHref="/shop/lucky-bamboo" products={bamboo} tone="sage" staff={staff} />}

      <section className="py-10" aria-labelledby="faq-title">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
        <h2 id="faq-title" className="text-3xl">Frequently asked questions</h2>
        <Accordion className="mt-4 rounded-card border border-border bg-card px-4">
          {HOME_FAQS.map((f) => (
            <AccordionItem key={f.q} value={f.q}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="my-6 flex flex-col items-start justify-between gap-6 rounded-card bg-primary p-8 text-primary-foreground md:flex-row md:items-center">
        <div>
          <h2 className="text-3xl">Need help choosing?</h2>
          <p className="mt-2 text-primary-foreground">Message our florists on WhatsApp — we&apos;ll suggest flowers for your occasion and budget.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {contact.whatsappHref && (
            <a href={`${contact.whatsappHref}?text=${encodeURIComponent("Hi Floral Art, please help me choose flowers.")}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white px-6 py-3 text-sm font-medium text-primary hover:bg-white/90">
              WhatsApp us
            </a>
          )}
          {contact.phoneHref && <a href={contact.phoneHref} className="rounded-full border border-white/70 px-6 py-3 text-sm font-medium hover:bg-white/10">Call {contact.phone}</a>}
        </div>
      </section>
    </div>
  );
}

const STORY_IMAGES = ["/images/products/decor-floral-mandap.jpg", "/images/products/blush-box-arrangement.jpg", "/images/products/white-serenity-bouquet.jpg"];

const HOME_FAQS = FAQS.slice(0, 6);
const faqLd = faqJsonLd(HOME_FAQS);

function PromoBand({ image, eyebrow, title, cta, href }: { image: string; eyebrow: string; title: string; cta: string; href: string }) {
  return (
    <Link href={href} className="group relative block min-h-64 overflow-hidden rounded-card">
      <Image src={image} alt="" fill sizes="(max-width: 768px) 100vw, 640px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-black/10" />
      <div className="absolute bottom-0 p-6 text-white">
        <p className="text-xs tracking-[0.3em] text-white/80">{eyebrow}</p>
        <h3 className="mt-1 text-2xl md:text-3xl">{title}</h3>
        <span className="mt-3 inline-block rounded-full bg-white px-5 py-2 text-sm font-medium text-primary">{cta}</span>
      </div>
    </Link>
  );
}
