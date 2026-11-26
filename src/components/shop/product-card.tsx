import Image from "next/image";
import Link from "next/link";
import { CardAddButton } from "@/components/shop/card-add-button";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import type { WishItem } from "@/components/wishlist/wishlist-provider";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

export type ProductCardData = {
  slug: string;
  name: string;
  price: number; // paise
  mrp?: number;
  unit?: string;
  variantId?: string;
  variantName?: string;
  image?: string;
  imageAlt?: string;
  /** Real ratings only — never set from invented data. */
  rating?: number;
  reviews?: number;
  sameDay?: boolean;
  badge?: string;
  tagline?: string[];
  blurb?: string;
};

/** Card colourways, all from brand tokens. */
export type CardTone = "ivory" | "blush" | "sage" | "olive" | "ink";

const TONES: Record<CardTone, { card: string; image: string; text: string; muted: string; button: "solid" | "outline" | "light" | "gold"; dark: boolean }> = {
  ivory: { card: "bg-card border border-border", image: "bg-surface", text: "text-ink", muted: "text-muted-foreground", button: "solid", dark: false },
  blush: { card: "bg-gradient-to-b from-blush/45 to-blush/15 border border-blush/60", image: "bg-blush/40", text: "text-ink", muted: "text-muted-foreground", button: "outline", dark: false },
  sage: { card: "bg-gradient-to-b from-secondary/70 to-secondary/30 border border-secondary", image: "bg-secondary/60", text: "text-ink", muted: "text-muted-foreground", button: "solid", dark: false },
  olive: { card: "bg-primary text-primary-foreground", image: "bg-primary-hover", text: "text-primary-foreground", muted: "text-primary-foreground", button: "light", dark: true },
  ink: { card: "bg-ink text-white", image: "bg-black/30", text: "text-white", muted: "text-white/85", button: "gold", dark: true },
};

/** Tone rotation for grids/carousels so a row feels curated rather than repetitive. */
export const TONE_CYCLE: CardTone[] = ["ivory", "blush", "sage", "ivory", "olive", "blush", "ivory", "sage", "ink"];

function Badge({ label, dark }: { label: string; dark: boolean }) {
  const style =
    label === "Sale"
      ? "bg-destructive text-white"
      : label === "Premium"
        ? "bg-ink text-gold"
        : label === "New Arrival"
          ? dark
            ? "bg-gold text-ink"
            : "bg-primary text-primary-foreground"
          : "bg-gold/90 text-ink";
  return <span className={cn("rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide shadow-sm", style)}>{label}</span>;
}

function Price({ price, mrp, unit, dark, size = "md" }: { price: number; mrp?: number; unit?: string; dark: boolean; size?: "md" | "lg" }) {
  const off = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={cn("font-semibold tracking-tight", size === "lg" ? "text-2xl" : "text-lg")}>{formatINR(price)}</span>
      {unit && <span className={cn("text-xs", dark ? "text-white" : "text-muted-foreground")}>/ {unit}</span>}
      {off > 0 && (
        <>
          <s className={cn("text-sm", dark ? "text-white" : "text-muted-foreground")}>{formatINR(mrp!)}</s>
          <span className={cn("rounded-full px-1.5 text-xs font-semibold", dark ? "bg-white text-ink" : "bg-success text-white")}>{off}% off</span>
        </>
      )}
    </p>
  );
}

const wishItem = (p: ProductCardData): WishItem => ({ slug: p.slug, name: p.name, price: p.price, mrp: p.mrp, image: p.image, variantId: p.variantId, variantName: p.variantName });

type CardProps = { p: ProductCardData; tone?: CardTone; arch?: boolean; staff?: boolean; priority?: boolean };

/**
 * Vertical product card (grids & carousels).
 * The whole card links to the product; the wishlist and add-to-cart buttons sit above the link.
 */
export function ProductCard({ p, tone = "ivory", arch = false, staff = false, priority = false }: CardProps) {
  const t = TONES[tone];
  return (
    <article className={cn("group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] p-2.5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg", t.card)}>
      <div className={cn("relative aspect-[4/5] overflow-hidden", arch ? "rounded-t-[999px] rounded-b-2xl" : "rounded-2xl", t.image)}>
        {p.image ? (
          <Image
            src={p.image}
            alt={p.imageAlt ?? p.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center font-serif text-2xl opacity-40">Floral Art</div>
        )}
      </div>
      {/* Sits on the card (not the image) so arch-shaped images never clip it. */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-start justify-between [&>*]:pointer-events-auto">
        {p.badge ? <Badge label={p.badge} dark={t.dark} /> : <span />}
        <WishlistButton item={wishItem(p)} />
      </div>

      <div className={cn("flex flex-1 flex-col gap-1.5 px-1.5 pb-1 pt-3", t.text)}>
        <h3 className="font-serif text-[1.35rem] leading-tight">
          <Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {p.name}
          </Link>
        </h3>
        {p.tagline && <p className={cn("text-[11px] uppercase tracking-[0.12em]", t.muted)}>{p.tagline.join(" · ")}</p>}
        <div className="mt-auto pt-1.5">
          <Price price={p.price} mrp={p.mrp} unit={p.unit} dark={t.dark} />
        </div>
        {!staff && p.variantId && (
          <CardAddButton
            item={{ variantId: p.variantId, slug: p.slug, name: p.name, variantName: p.variantName ?? "", image: p.image, unitPrice: p.price }}
            variant={t.button}
            className="mt-2 w-full"
          />
        )}
      </div>
    </article>
  );
}

type FeatureProps = { p: ProductCardData; tone?: CardTone; imageSide?: "left" | "right"; eyebrow?: string; staff?: boolean };

/** Wide editorial card for featured rows (image on one side, story on the other). */
export function ProductFeatureCard({ p, tone = "ivory", imageSide = "right", eyebrow, staff = false }: FeatureProps) {
  const t = TONES[tone];
  return (
    <article className={cn("@container group relative overflow-hidden rounded-[1.5rem] shadow-sm transition duration-300 hover:shadow-lg", t.card)}>
      <div className="grid h-full @xl:grid-cols-2">
      <div className={cn("relative aspect-[4/3] overflow-hidden @xl:aspect-auto @xl:min-h-80", imageSide === "left" ? "@xl:order-first" : "@xl:order-last", t.image)}>
        {p.image && (
          <Image src={p.image} alt={p.imageAlt ?? p.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 45vw, 560px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        )}
        <div className="absolute right-3 top-3"><WishlistButton item={wishItem(p)} /></div>
      </div>
      <div className={cn("flex flex-col justify-center gap-3 p-6 @2xl:p-8", t.text)}>
        <div className="flex flex-wrap items-center gap-3">
          {p.badge && <Badge label={p.badge} dark={t.dark} />}
          {eyebrow && !eyebrow.toLowerCase().startsWith(p.badge?.toLowerCase() ?? "\u0000") && (
            <span className={cn("flex items-center gap-2 text-[11px] uppercase tracking-[0.25em]", t.muted)}>
              {eyebrow} <span className={cn("h-px w-8", t.dark ? "bg-white/40" : "bg-gold")} aria-hidden />
            </span>
          )}
        </div>
        <h3 className="font-serif text-3xl leading-[1.05] @2xl:text-[2.6rem]">
          <Link href={`/product/${p.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{p.name}</Link>
        </h3>
        {p.blurb && <p className={cn("max-w-sm text-sm", t.muted)}>{p.blurb}</p>}
        <Price price={p.price} mrp={p.mrp} unit={p.unit} dark={t.dark} size="lg" />
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {!staff && p.variantId && (
            <CardAddButton
              item={{ variantId: p.variantId, slug: p.slug, name: p.name, variantName: p.variantName ?? "", image: p.image, unitPrice: p.price }}
              variant={t.button}
            />
          )}
          <Link href={`/product/${p.slug}`} className={cn("relative z-10 text-sm font-medium underline-offset-4 hover:underline", t.dark ? "text-white" : "text-primary")}>
            View details →
          </Link>
        </div>
        {p.tagline && <p className={cn("text-[11px] uppercase tracking-[0.15em]", t.muted)}>{p.tagline.join(" · ")}</p>}
      </div>
      </div>
    </article>
  );
}
