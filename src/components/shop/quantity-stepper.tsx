"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { value: number; onChange: (v: number) => void; min?: number; max?: number; label?: string; size?: "sm" | "md" };

export function QuantityStepper({ value, onChange, min = 1, max = 500, label = "Quantity", size = "md" }: Props) {
  const btn = cn("grid place-items-center text-foreground hover:bg-accent disabled:opacity-40", size === "sm" ? "size-8" : "size-10");
  return (
    <div className="inline-flex items-center rounded-full border border-border bg-card" role="group" aria-label={label}>
      <button type="button" className={cn(btn, "rounded-l-full")} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease quantity">
        <Minus className="size-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const n = Number.parseInt(e.target.value, 10);
          if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
        aria-label={label}
        className={cn("w-12 bg-transparent text-center font-medium [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none", size === "sm" ? "text-sm" : "")}
      />
      <button type="button" className={cn(btn, "rounded-r-full")} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase quantity">
        <Plus className="size-4" />
      </button>
    </div>
  );
}
