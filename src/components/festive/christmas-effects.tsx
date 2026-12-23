"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Snowflake } from "lucide-react";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "fa-snow";

/** Pages where falling snow would distract (payment); the garland still shows. */
const NO_SNOW = ["/checkout"];

/**
 * Christmas decoration for the storefront: a garland across the top of the page and gentle snowfall.
 * Purely decorative — aria-hidden, never catches clicks, off for "reduce motion", and shoppers can
 * switch the snow off (remembered on their device).
 */
export function ChristmasEffects() {
  const pathname = usePathname();
  // null until we've read the shopper's choice, so the snow never flashes on for someone who turned it off.
  const [snowOn, setSnowOn] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Private mode / storage blocked — just default to on.
    }
    setSnowOn(saved !== "off");
    return () => mq.removeEventListener("change", sync);
  }, []);

  const toggle = () => {
    const next = !snowOn;
    setSnowOn(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      // ignore
    }
  };

  const snowAllowed = !reducedMotion && !NO_SNOW.some((p) => pathname.startsWith(p));

  return (
    <>
      <Garland />
      {snowAllowed && snowOn && <Snowfall />}
      {snowAllowed && snowOn !== null && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={snowOn}
          aria-label={snowOn ? "Turn off falling snow" : "Turn on falling snow"}
          title={snowOn ? "Turn off snow" : "Turn on snow"}
          className={cn(
            "fixed bottom-5 left-5 z-40 grid size-11 place-items-center rounded-full border shadow-md transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:hidden",
            snowOn ? "border-primary bg-primary text-primary-foreground" : "border-line bg-white text-primary",
          )}
        >
          <Snowflake className="size-5" aria-hidden />
        </button>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Garland: our own pine swag with berries and baubles, drawn in SVG.  */
/* ------------------------------------------------------------------ */

const TILE = 180; // px width of one swag
/** Height of the swag curve (quadratic from y=4 dipping to y=13) at x within a tile. */
const swagY = (x: number) => 4 + 36 * (x / TILE) * (1 - x / TILE);

function Garland() {
  return (
    // Its own strip above the header (not overlaid), so it never covers the announcement bar or logo.
    <div aria-hidden className="pointer-events-none h-9 shrink-0 overflow-hidden bg-white print:hidden">
      <svg width="100%" height="36" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="fa-garland" width={TILE} height="36" patternUnits="userSpaceOnUse">
            {/* Swag line */}
            <path d={`M0 4 Q${TILE / 2} 22 ${TILE} 4`} fill="none" strokeWidth="3" style={{ stroke: "var(--color-primary-hover)" }} />
            {/* Pine needles along the swag */}
            {Array.from({ length: 13 }, (_, i) => {
              const t = i / 12;
              const x = t * TILE;
              const y = swagY(x);
              const fill = i % 2 ? "var(--color-success)" : "var(--color-primary)";
              return (
                <g key={i} style={{ fill }}>
                  <ellipse cx={x} cy={y - 3} rx="9" ry="3.2" transform={`rotate(-25 ${x} ${y - 3})`} />
                  <ellipse cx={x + 3} cy={y + 3} rx="9" ry="3.2" transform={`rotate(25 ${x + 3} ${y + 3})`} />
                </g>
              );
            })}
            {/* Berries */}
            {[30, 120].map((x) => (
              <g key={x} style={{ fill: "var(--color-destructive)" }}>
                <circle cx={x} cy={swagY(x) - 1} r="2.6" />
                <circle cx={x + 4} cy={swagY(x + 4) + 2} r="2.6" />
              </g>
            ))}
            {/* Hanging bauble in the middle of the swag */}
            <line x1={TILE / 2} y1="13" x2={TILE / 2} y2="22" strokeWidth="1" style={{ stroke: "var(--color-gold)" }} />
            <circle cx={TILE / 2} cy="27" r="5.5" style={{ fill: "var(--color-gold)" }} />
            <circle cx={TILE / 2 - 1.8} cy="25.2" r="1.6" fill="white" opacity="0.7" />
            {/* Bow where swags meet */}
            <g style={{ fill: "var(--color-destructive)" }}>
              <path d="M0 5 l-7 -4 v8 z" />
              <path d={`M${TILE} 5 l7 -4 v8 z`} />
              <circle cx="0" cy="5" r="2.4" />
              <circle cx={TILE} cy="5" r="2.4" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="36" fill="url(#fa-garland)" />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Snowfall: one fixed canvas, light on CPU, paused when tab is hidden. */
/* ------------------------------------------------------------------ */

type Flake = { x: number; y: number; r: number; speed: number; drift: number; phase: number; kind: "dot" | "flake" | "sparkle"; rot: number; spin: number };

export function Snowfall({ className = "z-30", density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const css = getComputedStyle(document.documentElement);
    const gold = css.getPropertyValue("--color-gold").trim() || "goldenrod";
    const shade = css.getPropertyValue("--color-primary").trim() || "gray";

    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    const make = (anywhere: boolean): Flake => {
      const roll = Math.random();
      const kind: Flake["kind"] = roll < 0.12 ? "flake" : roll < 0.2 ? "sparkle" : "dot";
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -12,
        r: kind === "flake" ? 6 + Math.random() * 5 : kind === "sparkle" ? 1.6 + Math.random() * 1.2 : 1.4 + Math.random() * 2.4,
        speed: 0.35 + Math.random() * 0.8,
        drift: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        kind,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.01,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Fewer flakes on phones: roughly one per 14px of width, 30–90.
      const target = Math.round(Math.max(30, Math.min(90, Math.round(w / 14))) * density);
      flakes = flakes.slice(0, target);
      while (flakes.length < target) flakes.push(make(true));
    };
    resize();
    window.addEventListener("resize", resize);

    const drawFlake = (f: Flake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.strokeStyle = "white";
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -f.r);
        ctx.moveTo(0, -f.r * 0.55);
        ctx.lineTo(f.r * 0.25, -f.r * 0.8);
        ctx.moveTo(0, -f.r * 0.55);
        ctx.lineTo(-f.r * 0.25, -f.r * 0.8);
        ctx.stroke();
      }
      ctx.restore();
    };

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.7); // frame-rate independent, capped after a pause
      last = now;
      ctx.clearRect(0, 0, w, h);
      // A soft olive shadow keeps white snow visible on the site's light background.
      ctx.shadowColor = shade;
      ctx.shadowBlur = 3;
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += 0.012 * dt;
        f.x += Math.sin(f.phase) * f.drift * 0.5 * dt;
        f.rot += f.spin * dt;
        if (f.y > h + 12 || f.x < -20 || f.x > w + 20) Object.assign(f, make(false));

        if (f.kind === "flake") {
          ctx.globalAlpha = 0.9;
          drawFlake(f);
        } else if (f.kind === "sparkle") {
          ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(f.phase * 3));
          ctx.fillStyle = gold;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = "white";
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [density]);

  // Default z-30: above page content but below the header, menus, dialogs and toasts; never takes clicks.
  return <canvas ref={ref} aria-hidden className={cn("pointer-events-none fixed inset-0 print:hidden", className)} />;
}
