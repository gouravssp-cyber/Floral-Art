"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { transitionOrder } from "@/lib/orders";

export type RiderState = { ok?: string; error?: string };

const schema = z.object({
  orderId: z.string().min(1).max(40),
  to: z.enum(["OUT_FOR_DELIVERY", "DELIVERED"]),
  receivedBy: z.string().trim().max(80).optional(),
});

/** Riders can only move their own assigned orders, and only to "out for delivery" or "delivered". */
export async function riderUpdate(_p: RiderState, fd: FormData): Promise<RiderState> {
  try {
    const me = await requireRole("DELIVERY", "STAFF");
    const parsed = schema.safeParse({ orderId: fd.get("orderId"), to: fd.get("to"), receivedBy: fd.get("receivedBy") || undefined });
    if (!parsed.success) return { error: "Invalid update." };
    const order = await db.order.findUnique({ where: { id: parsed.data.orderId }, select: { assignedToId: true } });
    if (!order) return { error: "Order not found." };
    if (me.role === "DELIVERY" && order.assignedToId !== me.id) return { error: "This delivery isn't assigned to you." };

    const note = parsed.data.to === "DELIVERED" ? (parsed.data.receivedBy ? `Received by ${parsed.data.receivedBy}` : "Delivered") : "Out for delivery";
    await transitionOrder(parsed.data.orderId, parsed.data.to, { changedBy: me.id, note });
    if (parsed.data.to === "DELIVERED" && parsed.data.receivedBy) {
      await db.order.update({ where: { id: parsed.data.orderId }, data: { deliveryProof: `Received by ${parsed.data.receivedBy}` } });
    }
    revalidatePath("/delivery");
    return { ok: parsed.data.to === "DELIVERED" ? "Marked delivered. Thank you!" : "Marked out for delivery." };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not update the delivery." };
  }
}
