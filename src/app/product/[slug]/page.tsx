import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Clock, Leaf, ShieldCheck, Truck } from "lucide-react";
import { AddToCart } from "@/components/shop/add-to-cart";
import { PincodeCheck } from "@/components/shop/pincode-check";
import { ProductCard, TONE_CYCLE } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { auth } from "@/lib/auth";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { isStaff } from "@/lib/roles";
import { getContactInfo } from "@/lib/settings";
import { WhatsAppOrderButton } from "@/components/shop/whatsapp-order-button";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { Stars } from "@/components/shop/stars";
import { deliveredOrderFor, getProductReviews } from "@/lib/reviews";
import { ReviewForm } from "./review-form";

type Props = { params: Promise<{ slug: string }> };

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found" };
  const title = p.seo?.metaTitle ?? `${p.name} — Buy Online, Delivery in Delhi NCR`;
  const description =
    p.seo?.metaDescription ?? `${p.name} from Floral Art. ${p.description ?? "Fresh flowers"} Same-day delivery across Delhi NCR.`.slice(0, 160);
  const image = p.seo?.ogImage ?? p.images[0]?.url;
  return {
    title,
    description,
    alternates: { canonical: p.seo?.canonicalUrl ?? `/product/${p.slug}` },
    robots: p.seo?.noIndex ? { index: false } : undefined,
    openGraph: { title: p.seo?.ogTitle ?? title, description, images: image ? [image] : undefined, type: "website" },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.variants.length === 0) notFound();

  const [related, session, contact] = await Promise.all([getRelatedProducts(product.categoryId, product.id), auth(), getContactInfo()]);
  const staff = isStaff(session?.user?.role);
  const [rv, eligible] = await Promise.all([
    getProductReviews(product.id),
    session?.user && !staff ? deliveredOrderFor(session.user.id, product.id) : Promise.resolve(null),
  ]);
  const canReview = !!eligible;
  const variants = product.variants.map((v) => ({
    id: v.id,
    name: v.name,
    priceRetail: v.priceRetail,
    available: Math.max(0, v.stock - v.reserved),
  }));
  const inStock = variants.some((v) => v.available > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.description ?? undefined,
        image: product.images.map((i) => new URL(i.url, siteUrl).toString()),
        sku: product.slug,
        brand: { "@type": "Brand", name: "Floral Art" },
        // Only real, approved reviews are published as structured data.
        ...(rv.count > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rv.average.toFixed(1), reviewCount: rv.count } } : {}),
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: (variants[0].priceRetail / 100).toFixed(2),
          availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          url: `${siteUrl}/product/${product.slug}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: product.category.name, item: `${siteUrl}/shop/${product.category.slug}` },
          { "@type": "ListItem", position: 3, name: product.name },
        ],
      },
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <nav aria-label="Breadcrumb" className="py-4 text-xs text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-primary">Home</Link></li>
          <li aria-hidden><ChevronRight className="size-3" /></li>
          <li><Link href={`/shop/${product.category.slug}`} className="hover:text-primary">{product.category.name}</Link></li>
          <li aria-hidden><ChevronRight className="size-3" /></li>
          <li aria-current="page" className="text-foreground">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
        <ProductGallery images={product.images} name={product.name} />

        <div className="space-y-6">
          <div>
            <p className="text-xs tracking-[0.3em] text-muted-foreground">{product.category.name.toUpperCase()}</p>
            <h1 className="mt-2 text-4xl leading-tight text-primary md:text-5xl">{product.name}</h1>
          </div>

          <AddToCart slug={product.slug} name={product.name} image={product.images[0]?.url} variants={variants} staff={staff} />
          {!staff && (
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <WhatsAppOrderButton
                whatsappHref={contact.whatsappHref}
                productName={product.name}
                variantName={variants[0].name}
                price={variants[0].priceRetail}
                url={`${siteUrl}/product/${product.slug}`}
              />
              <WishlistButton
                withLabel
                item={{ slug: product.slug, name: product.name, price: variants[0].priceRetail, image: product.images[0]?.url, variantId: variants[0].id, variantName: variants[0].name }}
              />
            </div>
          )}

          <PincodeCheck />

          <ul className="grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
            <li className="rounded-lg bg-surface p-3"><Truck className="mx-auto mb-1 size-5 text-primary" aria-hidden />Same-day in Delhi NCR</li>
            <li className="rounded-lg bg-surface p-3"><Leaf className="mx-auto mb-1 size-5 text-primary" aria-hidden />Fresh every morning</li>
            <li className="rounded-lg bg-surface p-3"><ShieldCheck className="mx-auto mb-1 size-5 text-primary" aria-hidden />Secure Razorpay checkout</li>
          </ul>

          <Accordion defaultValue={["description"]} className="rounded-card border border-border bg-card px-4">
            <AccordionItem value="description">
              <AccordionTrigger>Description</AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground">
                {product.description ?? "Fresh flowers, hand-picked and prepared by our florists."}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="care">
              <AccordionTrigger>Care instructions</AccordionTrigger>
              <AccordionContent className="space-y-1 text-sm text-muted-foreground">
                <p>Trim stems at an angle and place in clean, cool water.</p>
                <p>Change the water every two days and keep away from direct sun and fruit.</p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="delivery">
              <AccordionTrigger>Delivery information</AccordionTrigger>
              <AccordionContent className="space-y-1 text-sm text-muted-foreground">
                <p className="flex items-center gap-1.5"><Clock className="size-4" aria-hidden /> Choose your delivery date and time slot at checkout.</p>
                <p>Same-day delivery on orders placed before 2 PM (selected areas).</p>
                <p>Flowers are natural — shades and bloom size may vary slightly with the season.</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      <section className="mt-14" aria-labelledby="reviews-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="reviews-title" className="text-3xl">Customer reviews</h2>
          {rv.count > 0 && (
            <p className="flex items-center gap-2 text-sm"><Stars value={rv.average} size="md" /> <strong>{rv.average.toFixed(1)}</strong> <span className="text-muted-foreground">from {rv.count} review{rv.count === 1 ? "" : "s"}</span></p>
          )}
        </div>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_380px]">
          {rv.count === 0 ? (
            <p className="rounded-card border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">No reviews yet. Customers who receive this can share their experience here.</p>
          ) : (
            <ul className="space-y-3">
              {rv.reviews.map((r) => (
                <li key={r.id} className="rounded-card border border-border bg-card p-4">
                  <div className="flex items-center justify-between gap-2"><Stars value={r.rating} /><span className="text-xs text-muted-foreground">{r.createdAt.toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</span></div>
                  {r.title && <p className="mt-2 font-medium">{r.title}</p>}
                  <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
                  <p className="mt-2 text-xs font-medium">{r.name} · <span className="text-success">Verified buyer</span></p>
                </li>
              ))}
            </ul>
          )}
          <div>
            {canReview ? (
              <ReviewForm productId={product.id} />
            ) : (
              <p className="rounded-card border border-border bg-surface p-4 text-sm text-muted-foreground">
                {session?.user ? "You can review this once your order of it has been delivered." : <>Bought this? <Link href={`/login?callbackUrl=${encodeURIComponent(`/product/${product.slug}`)}`} className="text-primary underline">Sign in</Link> to write a review after delivery.</>}
              </p>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-3xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((p, i) => <ProductCard key={p.slug} p={p} staff={staff} tone={TONE_CYCLE[(i + 1) % TONE_CYCLE.length]} />)}
          </div>
        </section>
      )}
    </div>
  );
}
