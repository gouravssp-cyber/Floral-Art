"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireCustomer } from "@/lib/authz";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { deliveredOrderFor, displayName } from "@/lib/reviews";

export type ReviewState = { ok?: string; error?: string };

const schema = z.object({
  productId: z.string().min(1).max(40),
  rating: z.coerce.number().int().min(1, "Choose a star rating").max(5),
  title: z.string().trim().max(100).optional(),
  body: z.string().trim().min(10, "Please write at least a sentence (10+ characters)").max(2000),
});

/** Verified buyers only; reviews go to admin for approval before showing. */
export async function submitReview(_p: ReviewState, fd: FormData): Promise<ReviewState> {
  try {
    const user = await requireCustomer();
    const parsed = schema.safeParse({ productId: fd.get("productId"), rating: fd.get("rating"), title: fd.get("title") || undefined, body: fd.get("body") });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    const order = await deliveredOrderFor(user.id, parsed.data.productId);
    if (!order) return { error: "You can review this after your order of it has been delivered." };

    const data = {
      rating: parsed.data.rating,
      title: parsed.data.title ?? null,
      body: parsed.data.body,
      name: displayName(user.name, user.email),
      orderId: order.id,
      status: "PENDING" as const,
    };
    await db.review.upsert({
      where: { productId_userId: { productId: parsed.data.productId, userId: user.id } },
      update: data,
      create: { ...data, productId: parsed.data.productId, userId: user.id },
    });
    revalidatePath("/admin/reviews");
    return { ok: "Thank you! Your review will appear after a quick check by our team." };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not submit your review." };
  }
}
