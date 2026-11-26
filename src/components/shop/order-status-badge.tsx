import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Mirrors the OrderStatus enum in prisma/schema.prisma. */
export type OrderStatusValue =
  | "PENDING_PAYMENT" | "PAID" | "CONFIRMED" | "PREPARING" | "OUT_FOR_DELIVERY"
  | "DELIVERED" | "CANCELLED" | "REFUND_PENDING" | "REFUNDED" | "EXPIRED" | "FAILED";

const STYLES: Record<OrderStatusValue, { label: string; className: string }> = {
  PENDING_PAYMENT: { label: "Awaiting payment", className: "bg-amber-100 text-amber-900" },
  PAID: { label: "Paid", className: "bg-secondary text-secondary-foreground" },
  CONFIRMED: { label: "Confirmed", className: "bg-sky-100 text-sky-900" },
  PREPARING: { label: "Preparing", className: "bg-violet-100 text-violet-900" },
  OUT_FOR_DELIVERY: { label: "Out for delivery", className: "bg-orange-100 text-orange-900" },
  DELIVERED: { label: "Delivered", className: "bg-primary text-primary-foreground" },
  CANCELLED: { label: "Cancelled", className: "bg-red-100 text-red-900" },
  REFUND_PENDING: { label: "Refund pending", className: "bg-rose-100 text-rose-900" },
  REFUNDED: { label: "Refunded", className: "bg-muted text-muted-foreground" },
  EXPIRED: { label: "Expired", className: "bg-muted text-muted-foreground" },
  FAILED: { label: "Payment failed", className: "bg-red-100 text-red-900" },
};

export function OrderStatusBadge({ status, cod, className }: { status: OrderStatusValue; cod?: boolean; className?: string }) {
  const s = STYLES[status];
  // A COD order in PAID means "placed, cash due on delivery".
  const label = cod && status === "PAID" ? "Placed · COD" : s.label;
  return <Badge className={cn("border-transparent", s.className, className)}>{label}</Badge>;
}

export function PaymentChip({ cod }: { cod: boolean }) {
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium", cod ? "bg-gold/20 text-ink" : "bg-muted text-muted-foreground")}>
      {cod ? "Cash on delivery" : "Paid online"}
    </span>
  );
}
