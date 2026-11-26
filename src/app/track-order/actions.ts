"use server";

import type { OrderStatus } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";

export type TrackResult = {
  error?: string;
  order?: {
    orderNo: string;
    status: OrderStatus;
    cod: boolean;
    deliveryDate: string;
    slot?: string;
    recipient: string;
    items: string[];
    history: { status: OrderStatus; at: string; note?: string }[];
  };
};

const schema = z.object({
  orderNo: z.string().trim().toUpperCase().regex(/^FA-\d{8}-[0-9A-F]{6}$/, "Enter the order number from your confirmation email, e.g. FA-20261126-AB12CD"),
  phone: z
    .string()
    .transform((s) => s.replace(/\D/g, "").slice(-10))
    .pipe(z.string().regex(/^\d{10}$/, "Enter the 10-digit recipient mobile number used for the order")),
});

/**
 * Public order tracking (no login). Needs the order number AND the recipient's mobile number, so
 * order numbers alone can't be used to look up someone's order. Shows no address or price details.
 */
export async function trackOrder(_p: TrackResult, fd: FormData): Promise<TrackResult> {
  const parsed = schema.safeParse({ orderNo: fd.get("orderNo"), phone: String(fd.get("phone") ?? "").slice(-14) });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const o = await db.order.findUnique({
    where: { orderNo: parsed.data.orderNo },
    include: { slot: { select: { label: true } }, items: { select: { productName: true, quantity: true } }, history: { orderBy: { createdAt: "asc" } } },
  });
  const phone = (o?.shippingAddress as { phone?: string } | null)?.phone?.replace(/\D/g, "").slice(-10);
  if (!o || phone !== parsed.data.phone.slice(-10) || ["EXPIRED", "FAILED"].includes(o.status)) {
    return { error: "We couldn't find an order with that number and mobile number. Please check both and try again." };
  }
  const name = (o.shippingAddress as { name?: string } | null)?.name ?? "";
  return {
    order: {
      orderNo: o.orderNo,
      status: o.status,
      cod: o.paymentMethod === "COD",
      deliveryDate: o.deliveryDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }),
      slot: o.slot?.label,
      recipient: name.split(" ")[0] ?? "",
      items: o.items.map((i) => `${i.productName} × ${i.quantity}`),
      history: o.history
        .filter((h) => h.from !== h.to)
        .map((h) => ({ status: h.to, at: h.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }), note: h.to === "DELIVERED" ? h.note ?? undefined : undefined })),
    },
  };
}
