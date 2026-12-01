import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { OCCASIONS } from "@/lib/collections";
import { DEMO_OCCASIONS } from "@/lib/demo-products";

const baseMetadata: Metadata = {
  title: "Flowers by Occasion — Birthday, Anniversary, Sympathy & More",
  description: "Find the right flowers for every occasion: birthdays, anniversaries, love, congratulations, sympathy and get-well wishes. Same-day delivery in Delhi NCR.",
  alternates: { canonical: "/occasions" },
};

export default function OccasionsIndex() {
  const images = new Map(DEMO_OCCASIONS.map((o) => [o.key, o.image]));
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <p className="text-xs tracking-[0.3em] text-muted-foreground">SHOP BY OCCASION</p>
      <h1 className="mt-1 text-4xl text-primary md:text-5xl">Flowers for every moment</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Tell us the occasion and we&apos;ll help you say it with the right flowers — arranged fresh and delivered across Delhi, Gurugram and Noida.</p>
      <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {OCCASIONS.map((o) => (
          <li key={o.slug}>
            <Link href={`/occasions/${o.slug}`} className="group block overflow-hidden rounded-card border border-border bg-card">
              <span className="relative block aspect-[4/3] overflow-hidden">
                {images.get(o.slug) && <Image src={images.get(o.slug)!} alt="" fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />}
              </span>
              <span className="block p-4">
                <span className="block font-serif text-2xl text-primary">{o.heading ?? o.title}</span>
                <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">{o.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/occasions", baseMetadata);
