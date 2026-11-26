"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { transitionOrder } from "@/lib/orders";
import { refundOrder } from "@/lib/refunds";

export type ActionState = { ok?: string; error?: string };

const STATUSES = ["CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"] as const;

const statusSchema = z.object({
  orderId: z.string().min(1).max(40),
  to: z.enum(STATUSES),
  note: z.string().trim().max(300).optional(),
});

export async function updateOrderStatus(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole("STAFF");
    const parsed = statusSchema.safeParse({
      orderId: formData.get("orderId"),
      to: formData.get("to"),
      note: formData.get("note") || undefined,
    });
    if (!parsed.success) return { error: "Choose a valid status." };
    await transitionOrder(parsed.data.orderId, parsed.data.to, { changedBy: user.id, note: parsed.data.note });
    revalidatePath(`/admin/orders/${parsed.data.orderId}`);
    revalidatePath("/admin/orders");
    return { ok: "Status updated." };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not update the status." };
  }
}

const refundSchema = z.object({
  orderId: z.string().min(1).max(40),
  amount: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().positive().max(1_000_000).optional()),
  note: z.string().trim().max(300).optional(),
});

/** ADMIN only — sends a real refund through Razorpay. */
export async function refundOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    const user = await requireRole("ADMIN");
    const parsed = refundSchema.safeParse({ orderId: formData.get("orderId"), amount: formData.get("amount"), note: formData.get("note") || undefined });
    if (!parsed.success) return { error: "Enter a valid refund amount in rupees." };
    const amount = parsed.data.amount != null ? Math.round(parsed.data.amount * 100) : undefined;
    await refundOrder(parsed.data.orderId, { amount, by: user.id, note: parsed.data.note });
    revalidatePath(`/admin/orders/${parsed.data.orderId}`);
    revalidatePath("/admin/orders");
    return { ok: "Refund sent to Razorpay." };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not start the refund." };
  }
}

const assignSchema = z.object({ orderId: z.string().min(1).max(40), riderId: z.string().max(40) });

export async function assignRider(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireRole("STAFF");
    const parsed = assignSchema.safeParse({ orderId: formData.get("orderId"), riderId: formData.get("riderId") ?? "" });
    if (!parsed.success) return { error: "Choose a delivery person." };
    const { orderId, riderId } = parsed.data;
    if (riderId) {
      const rider = await db.user.findFirst({ where: { id: riderId, role: { in: ["DELIVERY", "STAFF"] } } });
      if (!rider) return { error: "That person isn't on the delivery team." };
    }
    await db.order.update({ where: { id: orderId }, data: { assignedToId: riderId || null } });
    revalidatePath(`/admin/orders/${orderId}`);
    return { ok: riderId ? "Delivery assigned." : "Delivery unassigned." };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not assign the delivery." };
  }
}

const notesSchema = z.object({ orderId: z.string().min(1).max(40), notes: z.string().max(2000) });

export async function saveOrderNotes(_prev: ActionState, formData: FormData): Promise<ActionState> {
  try {
    await requireRole("STAFF");
    const parsed = notesSchema.safeParse({ orderId: formData.get("orderId"), notes: formData.get("notes") ?? "" });
    if (!parsed.success) return { error: "Notes are too long." };
    await db.order.update({ where: { id: parsed.data.orderId }, data: { notes: parsed.data.notes || null } });
    revalidatePath(`/admin/orders/${parsed.data.orderId}`);
    return { ok: "Notes saved." };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not save notes." };
  }
}
