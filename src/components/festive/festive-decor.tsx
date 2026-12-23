import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Christmas ornaments (owner-supplied artwork, cut out to /public/festive/*.webp) used to dress the
 * header logo and footer while Admin → Settings → Festive decoration is active. Purely decorative:
 * empty alt text, aria-hidden, never catches clicks, hidden when printing.
 */
type Piece = { name: string; w: number; h: number; className?: string };

function Ornament({ name, w, h, className }: Piece) {
  return (
    <Image
      src={`/festive/${name}.webp`}
      alt=""
      aria-hidden
      width={w}
      height={h}
      loading="lazy"
      unoptimized // already small, pre-sized WebP
      className={cn("pointer-events-none select-none print:hidden", className)}
    />
  );
}

/** Santa hat perched on the "F" of the logo. */
export function LogoHat() {
  return <Ornament name="santa-hat" w={160} h={121} className="absolute -left-1 top-0 z-10 w-7 -rotate-[18deg] md:-left-1.5 md:top-0 md:w-9" />;
}

/** Holly sprigs either side of the announcement-bar text. */
export function HollySprig({ flip }: { flip?: boolean }) {
  return <Ornament name="holly" w={220} h={200} className={cn("h-4 w-auto shrink-0", flip && "-scale-x-100")} />;
}

/** Festive band across the top of the footer. */
export function FooterFestiveBand() {
  return (
    <div aria-hidden className="pointer-events-none relative border-b border-line bg-white print:hidden">
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-2 px-4 pt-4">
        <div className="flex items-end gap-1">
          <Ornament name="candles" w={220} h={207} className="h-16 w-auto sm:h-24" />
          <Ornament name="pinecones" w={220} h={192} className="hidden h-12 w-auto sm:block" />
          <Ornament name="gingerbread" w={191} h={220} className="hidden h-14 w-auto md:block" />
        </div>

        <div className="flex flex-col items-center pb-3 text-center">
          <Ornament name="wreath" w={220} h={209} className="h-16 w-auto sm:h-20" />
          <p className="mt-1 font-serif text-lg font-semibold leading-tight text-primary sm:text-2xl">Merry Christmas</p>
          <p className="text-[11px] tracking-[0.2em] text-muted-foreground sm:text-xs">&amp; A HAPPY NEW YEAR</p>
        </div>

        <div className="flex items-end gap-1">
          <Ornament name="reindeer" w={163} h={220} className="hidden h-16 w-auto md:block" />
          <Ornament name="bells" w={220} h={194} className="hidden h-14 w-auto sm:block" />
          <Ornament name="gift-green" w={208} h={220} className="h-12 w-auto sm:h-16" />
          <Ornament name="gift-red" w={205} h={220} className="-ml-3 h-10 w-auto sm:h-14" />
        </div>
      </div>
    </div>
  );
}
