"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";

export type CouponState = { ok?: string; error?: string };

const optDate = z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional();
const optNum = z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().min(0).max(1_000_000).optional());

const schema = z
  .object({
    id: z.string().max(40).optional(),
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{3,20}$/, "Code: 3–20 letters/numbers, no spaces"),
    type: z.enum(["PERCENT", "FLAT"]),
    value: z.coerce.number().positive("Enter the discount"),
    minOrder: optNum,
    maxDiscount: optNum,
    usageLimit: z.preprocess((v) => (v === "" || v == null ? undefined : v), z.coerce.number().int().min(1).optional()),
    validFrom: optDate,
    validTo: optDate,
    isActive: z.boolean(),
    isPublic: z.boolean(),
    title: z.string().trim().max(80).optional(),
    description: z.string().trim().max(300).optional(),
  })
  .refine((c) => c.type !== "PERCENT" || c.value <= 90, { message: "Percentage discount can be at most 90%", path: ["value"] });

const paise = (r?: number) => (r == null ? null : Math.round(r * 100));
const day = (s?: string, end = false) => (s ? new Date(`${s}T${end ? "23:59:59.999+05:30" : "00:00:00.000+05:30"}`) : null);

/** ADMIN only — discounts affect revenue. */
export async function saveCoupon(_p: CouponState, fd: FormData): Promise<CouponState> {
  try {
    await requireRole("ADMIN");
    const raw = Object.fromEntries(["id", "code", "type", "value", "minOrder", "maxDiscount", "usageLimit", "validFrom", "validTo", "title", "description"].map((k) => [k, fd.get(k) || undefined]));
    const parsed = schema.safeParse({ ...raw, isActive: fd.get("isActive") === "on", isPublic: fd.get("isPublic") === "on" });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    const c = parsed.data;
    const data = {
      code: c.code,
      type: c.type,
      value: c.type === "PERCENT" ? Math.round(c.value) : Math.round(c.value * 100),
      minOrder: paise(c.minOrder) ?? 0,
      maxDiscount: paise(c.maxDiscount),
      usageLimit: c.usageLimit ?? null,
      validFrom: day(c.validFrom),
      validTo: day(c.validTo, true),
      isActive: c.isActive,
      isPublic: c.isPublic,
      title: c.title ?? null,
      description: c.description ?? null,
    };
    if (c.id) await db.coupon.update({ where: { id: c.id }, data });
    else await db.coupon.create({ data });
    revalidatePath("/admin/coupons");
    revalidatePath("/offers");
    return { ok: "Coupon saved." };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") return { error: "A coupon with this code already exists." };
    console.error(err);
    return { error: "Could not save the coupon." };
  }
}
