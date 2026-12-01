import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MessageSquareHeart } from "lucide-react";
import { Stars } from "@/components/shop/stars";
import { db } from "@/lib/db";

const baseMetadata: Metadata = {
  title: "Customer Reviews",
  description: "What Floral Art customers say about our bouquets, arrangements and delivery — verified reviews from real orders.",
  alternates: { canonical: "/reviews" },
};

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const [reviews, agg] = await Promise.all([
    db.review.findMany({
      where: { status: "APPROVED" },
      orderBy: { createdAt: "desc" },
      take: 60,
      include: { product: { select: { name: true, slug: true, images: { take: 1, orderBy: { sortOrder: "asc" }, select: { url: true } } } } },
    }),
    db.review.aggregate({ where: { status: "APPROVED" }, _avg: { rating: true }, _count: { _all: true } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="text-xs tracking-[0.3em] text-muted-foreground">REVIEWS</p>
      <h1 className="mt-1 text-4xl text-primary md:text-5xl">What our customers say</h1>
      {agg._count._all > 0 && (
        <p className="mt-3 flex items-center gap-2"><Stars value={agg._avg.rating ?? 0} size="md" /> <strong>{(agg._avg.rating ?? 0).toFixed(1)} / 5</strong> <span className="text-sm text-muted-foreground">from {agg._count._all} verified reviews</span></p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">Every review comes from a customer whose order was delivered, and is checked by our team before it appears.</p>

      {reviews.length === 0 ? (
        <div className="mt-8 rounded-card border border-dashed border-border bg-card p-10 text-center">
          <MessageSquareHeart className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <p className="mt-3 text-muted-foreground">Reviews from our customers will appear here soon.</p>
        </div>
      ) : (
        <ul className="mt-8 columns-1 gap-4 sm:columns-2 [&>li]:mb-4">
          {reviews.map((r) => (
            <li key={r.id} className="break-inside-avoid rounded-card border border-border bg-card p-5">
              <Stars value={r.rating} />
              {r.title && <p className="mt-2 font-medium">{r.title}</p>}
              <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
              <Link href={`/product/${r.product.slug}`} className="mt-3 flex items-center gap-3 rounded-lg bg-muted/60 p-2 hover:bg-muted">
                <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                  {r.product.images[0] && <Image src={r.product.images[0].url} alt="" fill sizes="40px" className="object-cover" />}
                </span>
                <span className="text-sm"><span className="block font-medium">{r.product.name}</span><span className="text-xs text-muted-foreground">{r.name} · Verified buyer</span></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/reviews", baseMetadata);
