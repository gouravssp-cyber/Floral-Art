import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent } from "lucide-react";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { CopyCode } from "./copy-code";

const baseMetadata: Metadata = {
  title: "Offers & Deals on Flowers",
  description: "Current Floral Art offers and coupon codes on bouquets, arrangements and flower delivery in Delhi NCR.",
  alternates: { canonical: "/offers" },
};

export const dynamic = "force-dynamic";

export default async function OffersPage() {
  const now = new Date();
  const coupons = (
    await db.coupon.findMany({
      where: { isActive: true, isPublic: true, AND: [{ OR: [{ validFrom: null }, { validFrom: { lte: now } }] }, { OR: [{ validTo: null }, { validTo: { gte: now } }] }] },
      orderBy: { createdAt: "desc" },
    })
  ).filter((c) => c.usageLimit == null || c.usedCount < c.usageLimit);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs tracking-[0.3em] text-muted-foreground">OFFERS &amp; DEALS</p>
      <h1 className="mt-1 text-4xl text-primary md:text-5xl">Fresh offers</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">Copy a code and apply it at checkout. One coupon per order.</p>

      {coupons.length === 0 ? (
        <div className="mt-8 rounded-card border border-dashed border-border bg-card p-10 text-center">
          <BadgePercent className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-muted-foreground">No public offers right now — check back soon, or see our <Link href="/shop/bestsellers" className="text-primary underline">bestsellers</Link>.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {coupons.map((c, i) => {
            const headline = c.title ?? (c.type === "PERCENT" ? `${c.value}% off` : `${formatINR(c.value)} off`);
            const terms = [
              c.minOrder ? `On orders above ${formatINR(c.minOrder)}` : "No minimum order",
              c.maxDiscount ? `Max discount ${formatINR(c.maxDiscount)}` : "",
              c.validTo ? `Valid till ${c.validTo.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}` : "",
            ].filter(Boolean);
            return (
              <li key={c.id} className={i % 3 === 1 ? "rounded-[1.5rem] bg-primary p-6 text-primary-foreground" : i % 3 === 2 ? "rounded-[1.5rem] bg-gradient-to-br from-blush/60 to-blush/20 p-6" : "rounded-[1.5rem] bg-gradient-to-br from-secondary to-secondary/40 p-6"}>
                <p className="font-serif text-3xl leading-tight">{headline}</p>
                {c.description && <p className={i % 3 === 1 ? "mt-2 text-sm text-primary-foreground" : "mt-2 text-sm text-muted-foreground"}>{c.description}</p>}
                <div className="mt-5"><CopyCode code={c.code} /></div>
                <p className={i % 3 === 1 ? "mt-4 text-xs text-primary-foreground" : "mt-4 text-xs text-muted-foreground"}>{terms.join(" · ")}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/offers", baseMetadata);
