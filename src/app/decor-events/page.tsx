import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CalendarHeart, Flower2, Sparkles } from "lucide-react";
import { getSetting } from "@/lib/settings";
import { DECOR_GALLERY } from "@/lib/demo-products";

const baseMetadata: Metadata = {
  title: "Floral Decor for Weddings & Events in Delhi NCR",
  description: "Floral Art designs and installs fresh-flower decor for weddings, pujas, home functions and corporate events across Delhi, Gurugram and Noida.",
  alternates: { canonical: "/decor-events" },
};

export const dynamic = "force-dynamic";

export default async function DecorEventsPage() {
  const phone = (await getSetting("businessPhone").catch(() => "")) || "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="max-w-2xl">
        <p className="text-xs tracking-[0.3em] text-muted-foreground">DECOR &amp; EVENTS</p>
        <h1 className="mt-2 text-4xl text-primary md:text-5xl">Fresh-flower decor for your celebrations</h1>
        <p className="mt-4 text-muted-foreground">
          From entrance garlands and mandaps to table runners and statement installations — our florists design, deliver and set up
          decor across Delhi NCR.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {phone ? (
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
              Call {phone}
            </a>
          ) : null}
          <Link href="/login?callbackUrl=%2Faccount" className="rounded-full border border-border px-6 py-3 text-sm hover:border-primary">
            Create an account
          </Link>
        </div>
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          { icon: CalendarHeart, title: "Weddings & functions", text: "Mandaps, entrances, stages and car decor." },
          { icon: Sparkles, title: "Pujas & home events", text: "Garlands, rangoli petals and doorway torans." },
          { icon: Flower2, title: "Corporate & hotels", text: "Lobby arrangements, table centrepieces and weekly contracts." },
        ].map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-card border border-border bg-card p-4">
            <Icon className="size-5 text-primary" aria-hidden />
            <h2 className="mt-2 font-sans font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-3xl">Our recent work</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {DECOR_GALLERY.map((g) => (
          <li key={g.image} className="relative aspect-[3/4] overflow-hidden rounded-card bg-muted">
            <Image src={g.image} alt={g.alt} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/decor-events", baseMetadata);
