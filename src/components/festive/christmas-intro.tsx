"use client";

import "./christmas-intro.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Snowfall } from "./christmas-effects";
import { MUSIC_START_EVENT } from "./christmas-music";

export const INTRO_SEEN_KEY = "fa-xmas-intro";
const DURATION_MS = 7200;
const LEAVE_MS = 900;
const BOT_UA = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview|facebookexternalhit|whatsapp/i;

/**
 * Runs before the page paints (inline in the HTML): on the home page, first visit of the session,
 * it adds `fa-intro-pending` so a dark cover shows instead of a flash of the shop. Crawlers, speed
 * tests and "reduce motion" users never get it, so SEO and page-speed scores are unaffected.
 */
export const INTRO_PRE_PAINT_SCRIPT = `try{if(location.pathname==="/"&&/[?&]xmas-intro/.test(location.search)||location.pathname==="/"&&!sessionStorage.getItem("${INTRO_SEEN_KEY}")&&!${BOT_UA}.test(navigator.userAgent)&&!navigator.webdriver&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("fa-intro-pending")}}catch(e){}`;

/** Full-screen Christmas welcome on the home page, once per browser session (≈7 s, skippable). */
export function ChristmasIntro() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<"off" | "on" | "leaving">("off");
  const skipRef = useRef<HTMLButtonElement>(null);
  const holdRef = useRef(false);

  const close = useCallback(() => {
    setPhase((p) => (p === "on" ? "leaving" : p));
  }, []);

  // Decide once, on first load.
  useEffect(() => {
    const root = document.documentElement;
    // Preview link for the shop owner: /?xmas-intro plays it again; /?xmas-intro=hold keeps it on screen.
    const preview = new URLSearchParams(window.location.search).get("xmas-intro");
    holdRef.current = preview === "hold";
    let show = false;
    try {
      show =
        (pathname === "/" && preview !== null) ||
        pathname === "/" &&
        !sessionStorage.getItem(INTRO_SEEN_KEY) &&
        !BOT_UA.test(navigator.userAgent) &&
        !navigator.webdriver &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (show) sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      show = false;
    }
    if (show) setPhase("on");
    // The intro now covers the page itself; drop the pre-paint cover on the next frame.
    requestAnimationFrame(() => root.classList.remove("fa-intro-pending"));
    // Only on first mount — later client navigations never replay it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "on") {
      document.body.style.overflow = "hidden";
      skipRef.current?.focus({ preventScroll: true });
      const auto = holdRef.current ? 0 : window.setTimeout(close, DURATION_MS);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
      window.addEventListener("keydown", onKey);
      return () => {
        window.clearTimeout(auto);
        window.removeEventListener("keydown", onKey);
      };
    }
    if (phase === "leaving") {
      const t = window.setTimeout(() => {
        setPhase("off");
        document.body.style.overflow = "";
      }, LEAVE_MS);
      return () => window.clearTimeout(t);
    }
  }, [phase, close]);

  if (phase === "off") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Merry Christmas from Floral Art"
      className={cn("fa-intro fixed inset-0 z-[9999] overflow-hidden text-white", phase === "leaving" && "is-leaving")}
    >
      <Snowfall className="z-0" density={1.3} />
      <GoldParticles />

      <FloralCorner className="left-0 top-0" style={{ "--fx": "-60px", "--fy": "-60px", "--fr": "-30deg", animationDelay: "1.1s" }} />
      <FloralCorner className="right-0 top-0 -scale-x-100" style={{ "--fx": "60px", "--fy": "-60px", "--fr": "30deg", animationDelay: "1.3s" }} />
      <FloralCorner className="bottom-0 left-0 -scale-y-100" style={{ "--fx": "-60px", "--fy": "60px", "--fr": "30deg", animationDelay: "1.5s" }} />
      <FloralCorner className="bottom-0 right-0 -scale-100" style={{ "--fx": "60px", "--fy": "60px", "--fr": "-30deg", animationDelay: "1.7s" }} />

      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-3 px-6 pb-8 text-center sm:gap-4">
        <ChristmasTree />

        <h2 aria-label="Merry Christmas" className="flex flex-wrap justify-center gap-x-[0.35em] font-serif text-[clamp(2.3rem,8.5vw,5.75rem)] font-semibold leading-[1.05] tracking-[0.06em]">
          {/* Each word stays whole, so phones break the line between MERRY and CHRISTMAS. */}
          {["MERRY", "CHRISTMAS"].map((word, w) => (
            <span key={word} aria-hidden className="whitespace-nowrap">
              {word.split("").map((ch, i) => (
                <span key={i} className="fa-letter" style={{ animationDelay: `${3 + (w * 6 + i) * 0.05}s, 4.2s` }}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h2>
        <div aria-hidden className="fa-rule h-px w-40 bg-gradient-to-r from-transparent via-champagne to-transparent sm:w-64" />
        <p className="fa-rise max-w-md font-serif text-lg italic text-champagne sm:text-2xl" style={{ animationDelay: "4s" }}>
          Celebrate the Magic of Christmas with Floral Art Decor
        </p>
        <button
          type="button"
          onClick={() => {
            // This click lets the browser play sound: start the Christmas music as the shop opens.
            window.dispatchEvent(new Event(MUSIC_START_EVENT));
            close();
          }}
          className="fa-rise mt-2 rounded-full border border-champagne/70 bg-gradient-to-b from-champagne to-gold px-8 py-3 text-sm font-semibold uppercase tracking-[0.25em] text-festive-night shadow-[0_0_30px_-5px_var(--color-champagne)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne"
          style={{ animationDelay: "4.7s" }}
        >
          Enter website
        </button>
      </div>

      <button
        ref={skipRef}
        type="button"
        onClick={close}
        className="absolute right-4 top-4 z-20 rounded-full border border-white/40 bg-black/25 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-white backdrop-blur transition hover:bg-black/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
      >
        Skip intro
      </button>
      <div aria-hidden className="fa-progress absolute inset-x-0 bottom-0 z-20 h-0.5 bg-champagne/70" />
    </div>
  );
}

/* ------------------------------ Tree ------------------------------ */

const LIGHTS: [number, number][] = [
  [92, 62], [108, 70], [82, 84], [100, 90], [118, 86], [70, 110], [88, 118], [110, 120], [130, 112],
  [60, 140], [78, 150], [100, 154], [122, 150], [142, 142], [52, 172], [72, 182], [96, 188], [120, 186], [146, 178], [158, 170],
];
const ORNAMENTS: [number, number, "red" | "gold"][] = [
  [96, 76, "red"], [76, 98, "gold"], [120, 100, "red"], [92, 128, "gold"], [64, 132, "red"], [136, 130, "gold"],
  [84, 164, "red"], [112, 168, "gold"], [56, 192, "gold"], [140, 196, "red"], [100, 204, "red"],
];

function ChristmasTree() {
  return (
    <div className="relative h-[min(34vh,320px)] aspect-[200/250]">
      <div aria-hidden className="fa-tree-glow absolute inset-[-25%] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-champagne)_35%,transparent)_0%,transparent_60%)]" />
      <Sleigh />
      <svg viewBox="0 0 200 250" className="fa-tree relative h-full w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="fa-pine" x1="0" x2="1">
            <stop offset="0" style={{ stopColor: "var(--color-festive-pine)" }} />
            <stop offset=".55" style={{ stopColor: "var(--color-festive-pine-light)" }} />
            <stop offset="1" style={{ stopColor: "var(--color-festive-pine)" }} />
          </linearGradient>
          <radialGradient id="fa-bauble-red" cx=".35" cy=".35">
            <stop offset="0" stopColor="white" stopOpacity=".7" />
            <stop offset=".25" style={{ stopColor: "var(--color-festive-red)" }} />
            <stop offset="1" style={{ stopColor: "var(--color-festive-red)" }} />
          </radialGradient>
          <radialGradient id="fa-bauble-gold" cx=".35" cy=".35">
            <stop offset="0" stopColor="white" stopOpacity=".8" />
            <stop offset=".3" style={{ stopColor: "var(--color-champagne)" }} />
            <stop offset="1" style={{ stopColor: "var(--color-gold)" }} />
          </radialGradient>
          <filter id="fa-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Trunk + pot */}
        <rect x="92" y="214" width="16" height="16" rx="2" style={{ fill: "var(--color-ink)" }} />
        <path d="M74 228 h52 l-6 20 h-40 z" style={{ fill: "var(--color-festive-red)" }} />
        <path d="M74 228 h52" strokeWidth="3" style={{ stroke: "var(--color-gold)" }} />

        {/* Tiers with scalloped hems */}
        <path d="M100 40 L150 110 Q138 104 128 112 Q114 104 100 112 Q86 104 72 112 Q62 104 50 110 Z" fill="url(#fa-pine)" />
        <path d="M100 70 L168 160 Q154 152 140 162 Q124 152 108 162 Q92 152 76 162 Q60 152 46 162 Q38 154 32 160 Z" fill="url(#fa-pine)" />
        <path d="M100 110 L182 214 Q166 206 150 216 Q132 206 116 216 Q100 206 84 216 Q68 206 50 216 Q34 206 18 214 Z" fill="url(#fa-pine)" />

        {/* Ribbons (red) and a gold bead garland */}
        <path d="M66 100 Q100 118 138 96" fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: "var(--color-festive-red)" }} />
        <path d="M44 150 Q100 176 160 144" fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: "var(--color-festive-red)" }} />
        <path d="M30 200 Q100 228 176 196" fill="none" strokeWidth="4" strokeLinecap="round" style={{ stroke: "var(--color-festive-red)" }} />
        <path d="M58 124 Q100 140 146 120 M40 176 Q100 198 166 170" fill="none" strokeWidth="1.4" strokeDasharray="0.1 5" strokeLinecap="round" style={{ stroke: "var(--color-champagne)" }} />

        {/* Pinecones */}
        {[[58, 112], [146, 160], [70, 212]].map(([x, y], i) => (
          <g key={i} className="fa-ornament" style={{ animationDelay: `${1.6 + i * 0.1}s` }}>
            <ellipse cx={x} cy={y} rx="4" ry="6" style={{ fill: "var(--color-gold)" }} opacity=".75" />
            <path d={`M${x - 3} ${y - 2} h6 M${x - 3.5} ${y + 1} h7 M${x - 3} ${y + 4} h6`} strokeWidth=".8" style={{ stroke: "var(--color-ink)" }} />
          </g>
        ))}

        {/* Flowers on the tree: roses and lilies */}
        {[[108, 140], [60, 168], [150, 200]].map(([x, y], i) => (
          <g key={`r${i}`} className="fa-ornament" style={{ animationDelay: `${1.7 + i * 0.12}s` }}>
            <circle cx={x} cy={y} r="5.5" style={{ fill: "var(--color-festive-red)" }} />
            <path d={`M${x} ${y} m-2.5 0 a2.5 2.5 0 1 1 2.5 2.5 a4 4 0 1 1 -4 -4`} fill="none" strokeWidth=".9" stroke="white" opacity=".55" />
          </g>
        ))}
        {[[84, 104], [130, 176], [40, 204]].map(([x, y], i) => (
          <g key={`l${i}`} className="fa-ornament" fill="white" style={{ animationDelay: `${1.8 + i * 0.12}s` }}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse key={a} cx={x} cy={y - 4} rx="1.8" ry="4.5" transform={`rotate(${a} ${x} ${y})`} />
            ))}
            <circle cx={x} cy={y} r="1.4" style={{ fill: "var(--color-gold)" }} />
          </g>
        ))}

        {/* Ornaments */}
        {ORNAMENTS.map(([x, y, c], i) => (
          <g key={i} className="fa-ornament" style={{ animationDelay: `${1.3 + i * 0.08}s` }}>
            <circle cx={x} cy={y} r="5" fill={`url(#fa-bauble-${c})`} />
            <rect x={x - 1.5} y={y - 7} width="3" height="2.5" style={{ fill: "var(--color-gold)" }} />
          </g>
        ))}

        {/* Fairy lights */}
        <g filter="url(#fa-glow)">
          {LIGHTS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.9" className="fa-light" style={{ fill: "var(--color-champagne)", animationDelay: `${(i % 7) * 0.23}s` }} />
          ))}
        </g>

        {/* Star with turning rays */}
        <g className="fa-rays" opacity=".7">
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1="100" y1="22" x2="100" y2={i % 2 ? 6 : 0} strokeWidth="1" transform={`rotate(${i * 30} 100 36)`} style={{ stroke: "var(--color-champagne)" }} />
          ))}
        </g>
        <path
          className="fa-star"
          d="M100 22 l4.7 9.6 10.6 1.5 -7.7 7.5 1.8 10.5 -9.4 -5 -9.4 5 1.8 -10.5 -7.7 -7.5 10.6 -1.5 z"
          filter="url(#fa-glow)"
          style={{ fill: "var(--color-gold)" }}
        />
      </svg>
    </div>
  );
}

/* --------------------------- Floral corners --------------------------- */

function FloralCorner({ className, style }: { className?: string; style?: React.CSSProperties & Record<`--${string}`, string> }) {
  return (
    <div aria-hidden className={cn("fa-corner pointer-events-none absolute z-[5] w-[min(42vw,260px)]", className)} style={style}>
      <svg viewBox="0 0 220 220" className="fa-sway w-full overflow-visible">
        {/* Pine sprigs */}
        {[
          ["M0 30 Q70 40 150 18", 0],
          ["M10 0 Q40 70 30 160", 1],
          ["M0 80 Q60 70 110 100", 2],
        ].map(([d, i]) => (
          <g key={i as number}>
            <path d={d as string} fill="none" strokeWidth="2" style={{ stroke: "var(--color-festive-pine-light)" }} />
            <path d={d as string} fill="none" strokeWidth="9" strokeDasharray="1.5 3.5" style={{ stroke: "var(--color-festive-pine-light)" }} opacity=".9" />
          </g>
        ))}
        {/* Poinsettia */}
        <g transform="translate(62 62)">
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx="0" cy="-20" rx="7" ry="20" transform={`rotate(${i * 45})`} style={{ fill: "var(--color-festive-red)" }} />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <ellipse key={i} cx="0" cy="-11" rx="4" ry="11" transform={`rotate(${i * 60 + 22})`} style={{ fill: "var(--color-festive-red)" }} opacity=".75" />
          ))}
          {[[-3, -2], [3, -1], [0, 3], [-2, 4], [3, 4]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.8" style={{ fill: "var(--color-champagne)" }} />
          ))}
        </g>
        {/* Red rose */}
        <g transform="translate(128 40)">
          <circle r="13" style={{ fill: "var(--color-festive-red)" }} />
          <path d="M0 0 m-5 0 a5 5 0 1 1 5 5 a8 8 0 1 1 -8 -8 a11 11 0 1 1 11 11" fill="none" stroke="white" strokeWidth="1.2" opacity=".45" />
        </g>
        {/* White lily */}
        <g transform="translate(34 132)">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path key={a} d="M0 0 C6 -8 5 -20 0 -26 C-5 -20 -6 -8 0 0" fill="white" transform={`rotate(${a})`} />
          ))}
          {[0, 72, 144, 216, 288].map((a) => (
            <line key={a} x1="0" y1="0" x2="0" y2="-9" strokeWidth="1" transform={`rotate(${a})`} style={{ stroke: "var(--color-gold)" }} />
          ))}
        </g>
        {/* Berries and a small white bloom */}
        {[[100, 92], [106, 98], [96, 100], [150, 16], [156, 22]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.4" style={{ fill: "var(--color-festive-red)" }} />
        ))}
        <g transform="translate(14 72)" fill="white">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-5" rx="3" ry="5" transform={`rotate(${a})`} />
          ))}
          <circle r="2" style={{ fill: "var(--color-gold)" }} />
        </g>
      </svg>
    </div>
  );
}

/* ------------------------------ Sleigh ------------------------------ */
/* Faces right: sleigh with Santa at the back, three reindeer leading. It swoops in from the
   top-left and lands beside the tree, where it stays until the intro ends. */

const GOLD = { fill: "var(--color-champagne)" } as const;
const RED = { fill: "var(--color-festive-red)" } as const;

/** One reindeer, ~50×46 units, facing right, origin at the middle of its body. */
function Reindeer({ x, y, lead }: { x: number; y: number; lead?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} style={GOLD}>
      {/* Hind legs, then front legs — they swing in opposite directions while flying */}
      <g className="fa-leg-back" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--color-champagne)" }}>
        <path d="M-11 4 l-7 7 l-3 7" />
        <path d="M-7 5 l-4 8 l-5 6" />
      </g>
      <g className="fa-leg-front" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--color-champagne)" }}>
        <path d="M9 5 l8 6 l6 2" />
        <path d="M12 4 l7 8 l7 0" />
      </g>
      {/* Body, tail, neck, head */}
      <ellipse cx="0" cy="0" rx="16" ry="8.5" />
      <path d="M-15 -3 l-6 -4 l2 6 z" />
      <path d="M9 -5 Q15 -13 19 -21 L25 -19 Q22 -9 16 3 Z" />
      <ellipse cx="25" cy="-22" rx="6.5" ry="4" transform="rotate(-12 25 -22)" />
      <ellipse cx="20" cy="-26" rx="2.4" ry="1.2" transform="rotate(-40 20 -26)" />
      {/* Branched antlers */}
      <g fill="none" strokeWidth="1.6" strokeLinecap="round" style={{ stroke: "var(--color-champagne)" }}>
        <path d="M22 -25 q-3 -7 -9 -11 M17 -31 l-5 0 M15 -34 l-2 -4" />
        <path d="M24 -26 q1 -8 6 -13 M28 -35 l4 -2 M27 -31 l5 1" />
      </g>
      {/* Harness */}
      <path d="M8 -6 q4 6 2 12" fill="none" strokeWidth="2" style={{ stroke: "var(--color-festive-red)" }} />
      <circle cx="11" cy="1" r="1.4" style={{ fill: "var(--color-gold)" }} />
      {/* The lead reindeer has a red nose */}
      {lead && <circle cx="31.5" cy="-23" r="2.4" className="fa-light" style={RED} />}
    </g>
  );
}

function Sleigh() {
  return (
    <div
      aria-hidden
      className="fa-sleigh pointer-events-none absolute bottom-[2%] left-[48%] z-[6] w-[44vw] sm:left-[80%] sm:w-[min(46vw,400px)]"
    >
      {/* Golden trail while flying — fades once the sleigh lands */}
      <div className="fa-trail absolute right-[78%] top-[62%] -translate-y-1/2">
        <div className="h-[3px] w-[60vw] rounded-full bg-gradient-to-l from-champagne via-gold/50 to-transparent blur-[1px]" />
        <div className="absolute right-0 top-1/2 h-6 w-[40vw] -translate-y-1/2 rounded-full bg-gradient-to-l from-champagne/30 to-transparent blur-md" />
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className="fa-light absolute size-1 rounded-full bg-champagne"
            style={{ right: `${4 + i * 9}%`, top: `${((i * 37) % 13) - 6}px`, animationDelay: `${(i % 5) * 0.15}s` }}
          />
        ))}
      </div>

      <svg viewBox="0 0 320 96" className="fa-bob w-full overflow-visible drop-shadow-[0_0_8px_var(--color-champagne)]">
        {/* Reins: Santa's hand → each reindeer's harness */}
        <path d="M80 40 Q120 52 144 58 Q172 62 199 57 Q226 52 254 57" fill="none" strokeWidth="1.1" style={{ stroke: "var(--color-champagne)" }} />

        <Reindeer x={140} y={60} />
        <Reindeer x={195} y={56} />
        <Reindeer x={250} y={52} lead />

        {/* Sack of gifts behind Santa */}
        <g>
          <path d="M12 44 Q8 26 20 20 Q30 16 36 24 Q42 34 38 46 Z" style={{ fill: "var(--color-gold)" }} />
          <path d="M18 21 q6 -6 12 0" fill="none" strokeWidth="1.6" style={{ stroke: "var(--color-festive-red)" }} />
          <rect x="16" y="10" width="10" height="10" rx="1" style={RED} transform="rotate(-12 21 15)" />
          <path d="M21 9 v12 M15 15 h12" strokeWidth="1.4" transform="rotate(-12 21 15)" style={{ stroke: "var(--color-champagne)" }} />
          <rect x="26" y="13" width="8" height="8" rx="1" style={{ fill: "var(--color-festive-pine-light)" }} />
          <path d="M30 13 v8" strokeWidth="1.3" style={{ stroke: "var(--color-champagne)" }} />
        </g>

        {/* Santa */}
        <g>
          <ellipse cx="56" cy="40" rx="15" ry="13" style={RED} />
          <path d="M42 42 h28" strokeWidth="3.4" style={{ stroke: "var(--color-ink)" }} />
          <rect x="53" y="39.5" width="6" height="5" rx="1" fill="none" strokeWidth="1.3" style={{ stroke: "var(--color-gold)" }} />
          {/* Arm holding the reins */}
          <path d="M62 34 q10 2 17 6" fill="none" strokeWidth="5" strokeLinecap="round" style={{ stroke: "var(--color-festive-red)" }} />
          <circle cx="80" cy="40.5" r="3" fill="white" />
          {/* Face, beard, hat */}
          <circle cx="60" cy="20" r="7" style={GOLD} />
          <path d="M52 21 Q52 34 61 35 Q70 34 68 21 Q64 25 60 24 Q55 25 52 21 Z" fill="white" />
          <circle cx="63" cy="18.5" r="0.9" style={{ fill: "var(--color-ink)" }} />
          <path d="M52 15 Q58 2 70 6 Q64 8 66 15 Z" style={RED} />
          <path d="M51.5 15.5 h16" strokeWidth="3.4" strokeLinecap="round" stroke="white" />
          <circle cx="71" cy="7" r="2.8" fill="white" />
        </g>

        {/* Sleigh body with gold trim and a curled front */}
        <path
          d="M6 40 Q4 64 26 68 L80 68 Q100 68 106 50 Q110 38 102 36 Q95 36 97 46 Q95 58 80 58 L36 58 Q28 58 27 46 Q26 34 14 32 Z"
          strokeWidth="2"
          style={{ fill: "var(--color-festive-red)", stroke: "var(--color-gold)" }}
        />
        <path d="M30 63 h50" strokeWidth="1.4" strokeDasharray="3 3" style={{ stroke: "var(--color-champagne)" }} />
        {/* Runners */}
        <g fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: "var(--color-gold)" }}>
          <path d="M26 68 v12 M80 68 v12" />
          <path d="M2 80 L92 80 Q110 80 114 66 Q116 58 110 58" />
        </g>
      </svg>
    </div>
  );
}

/* --------------------------- Gold particles --------------------------- */

function GoldParticles() {
  // Fixed pseudo-random layout so it looks scattered but is stable between renders.
  const dots = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        left: (i * 37) % 100,
        size: 2 + ((i * 7) % 4),
        duration: 5 + ((i * 13) % 6),
        delay: (i * 0.29) % 4,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      {dots.map((d, i) => (
        <span
          key={i}
          className="fa-particle absolute bottom-[-10px] rounded-full bg-champagne shadow-[0_0_8px_var(--color-champagne)]"
          style={{ left: `${d.left}%`, width: d.size, height: d.size, animationDuration: `${d.duration}s`, animationDelay: `${d.delay}s` }}
        />
      ))}
    </div>
  );
}
