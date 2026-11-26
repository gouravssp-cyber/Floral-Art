"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";

export type ModState = { ok?: string; error?: string };

export async function moderateReview(_p: ModState, fd: FormData): Promise<ModState> {
  try {
    await requireRole("STAFF");
    const parsed = z.object({ id: z.string().min(1).max(40), status: z.enum(["APPROVED", "REJECTED", "PENDING"]) }).safeParse({ id: fd.get("id"), status: fd.get("status") });
    if (!parsed.success) return { error: "Invalid action." };
    const r = await db.review.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status }, include: { product: { select: { slug: true } } } });
    revalidatePath("/admin/reviews");
    revalidatePath("/reviews");
    revalidatePath(`/product/${r.product.slug}`);
    return { ok: parsed.data.status === "APPROVED" ? "Review published." : parsed.data.status === "REJECTED" ? "Review hidden." : "Moved back to pending." };
  } catch {
    return { error: "Could not update the review." };
  }
}
