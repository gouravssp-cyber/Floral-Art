"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  image: string;
  alt: string;
  eyebrow?: string;
  title: string;
  text?: string;
  cta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
};

type Props = { slides: HeroSlide[]; intervalMs?: number };

/** Full-width 60vh hero slider with centred content, auto-play (pauses on hover/focus and for reduced motion). */
export function HeroCarousel({ slides, intervalMs = 5000 }: Props) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || paused || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => api.scrollNext(), intervalMs);
    return () => window.clearInterval(id);
  }, [api, paused, intervalMs, slides.length]);

  const go = useCallback((i: number) => api?.scrollTo(i), [api]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <Carousel setApi={setApi} opts={{ loop: true }} className="overflow-hidden rounded-card">
        <CarouselContent className="ml-0">
          {slides.map((s, i) => (
            <CarouselItem
              key={s.title}
              className="relative h-[60vh] min-h-[380px] max-h-[720px] pl-0"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
            >
              <Image
                src={s.image}
                alt={s.alt}
                fill
                priority={i === 0}
                fetchPriority={i === 0 ? "high" : "low"}
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/45 to-black/60" />
              <div className="relative flex h-full flex-col items-center justify-center px-6 text-center text-white">
                {s.eyebrow && <p className="text-xs tracking-[0.35em] text-white/85 md:text-sm">{s.eyebrow}</p>}
                <h2 className="mt-3 max-w-3xl text-4xl leading-tight md:text-6xl lg:text-7xl">{s.title}</h2>
                {s.text && <p className="mt-4 max-w-xl text-sm text-white/90 md:text-lg">{s.text}</p>}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href={s.cta.href}
                    className="rounded-full bg-primary px-8 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary-hover md:text-base"
                  >
                    {s.cta.label}
                  </Link>
                  {s.secondaryCta && (
                    <Link
                      href={s.secondaryCta.href}
                      className="rounded-full border border-white/80 px-8 py-3 text-sm font-medium text-white transition hover:bg-white hover:text-primary md:text-base"
                    >
                      {s.secondaryCta.label}
                    </Link>
                  )}
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            aria-label="Previous slide"
            className="absolute left-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40 md:grid"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => api?.scrollNext()}
            aria-label="Next slide"
            className="absolute right-4 top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40 md:grid"
          >
            <ChevronRight className="size-5" />
          </button>
          <div className="absolute inset-x-0 bottom-3 flex justify-center">
            {slides.map((s, i) => (
              // 24px-tall tap target around a small visible dot.
              <button
                key={s.title}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={current === i}
                className="group/dot grid h-6 min-w-6 place-items-center px-1"
              >
                <span
                  className={cn(
                    "block h-2 rounded-full transition-all",
                    current === i ? "w-8 bg-white" : "w-2 bg-white/55 group-hover/dot:bg-white/80",
                  )}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
