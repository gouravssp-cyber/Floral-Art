"use client";

import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ProductCard, TONE_CYCLE, type CardTone, type ProductCardData } from "@/components/shop/product-card";

type Props = {
  title: string;
  eyebrow?: string;
  viewAllHref?: string;
  products: ProductCardData[];
  /** Mixed colourways (default) or a single tone for the whole row. */
  tone?: CardTone | "mixed";
  arch?: boolean;
  staff?: boolean;
};

export function ProductCarousel({ title, eyebrow, viewAllHref, products, tone = "mixed", arch, staff }: Props) {
  return (
    <section className="py-8" aria-label={title}>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="text-xs tracking-[0.3em] text-muted-foreground">{eyebrow}</p>}
          <h2 className="text-3xl md:text-4xl">{title}</h2>
        </div>
        {viewAllHref && (
          <Link href={viewAllHref} className="shrink-0 rounded-full border border-border px-4 py-1.5 text-sm font-medium text-primary hover:border-primary">
            View all
          </Link>
        )}
      </div>
      <Carousel opts={{ align: "start", dragFree: true }} className="relative">
        <CarouselContent className="-ml-4">
          {products.map((p, i) => (
            <CarouselItem key={p.slug} className="basis-[72%] pl-4 sm:basis-1/3 lg:basis-1/4 xl:basis-1/5">
              <ProductCard p={p} tone={tone === "mixed" ? TONE_CYCLE[i % TONE_CYCLE.length] : tone} arch={arch && i % 2 === 1} staff={staff} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="-left-3 hidden size-10 border-border bg-card shadow-md md:flex" />
        <CarouselNext className="-right-3 hidden size-10 border-border bg-card shadow-md md:flex" />
      </Carousel>
    </section>
  );
}
