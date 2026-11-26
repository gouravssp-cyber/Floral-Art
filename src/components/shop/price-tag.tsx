import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

type Props = {
  /** Selling price in paise (GST-inclusive). */
  price: number;
  /** Optional MRP in paise; shows strike-through and % off when higher than price. */
  mrp?: number;
  unit?: string;
  size?: "sm" | "lg";
  className?: string;
};

export function PriceTag({ price, mrp, unit, size = "sm", className }: Props) {
  const off = mrp && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return (
    <p className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      <span className={cn("font-semibold text-foreground", size === "lg" ? "text-2xl" : "text-base")}>
        {formatINR(price)}
      </span>
      {unit && <span className="text-xs text-muted-foreground">/ {unit}</span>}
      {off > 0 && (
        <>
          <s className="text-sm text-muted-foreground">{formatINR(mrp!)}</s>
          <span className="text-sm font-medium text-success">{off}% off</span>
        </>
      )}
    </p>
  );
}
