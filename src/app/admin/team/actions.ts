"use server";

import { revalidatePath } from "next/cache";
import { hash } from "bcryptjs";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";

export type TeamState = { ok?: string; error?: string };

const ROLES = ["ADMIN", "STAFF", "SEO", "DELIVERY"] as const;
const password = z.string().min(8, "Password must be at least 8 characters").max(200);

const createSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(120),
  role: z.enum(ROLES),
  password,
});

/** ADMIN only — creates a back-office account that signs in at /admin-login. */
export async function addTeamMember(_p: TeamState, fd: FormData): Promise<TeamState> {
  try {
    await requireRole("ADMIN");
    const parsed = createSchema.safeParse({ name: fd.get("name"), email: fd.get("email"), role: fd.get("role"), password: fd.get("password") });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
    if (existing && !ROLES.includes(existing.role as (typeof ROLES)[number])) {
      return { error: "That email already belongs to a customer account. Use a different email for staff." };
    }
    const passwordHash = await hash(parsed.data.password, 12);
    await db.user.upsert({
      where: { email: parsed.data.email },
      update: { name: parsed.data.name, role: parsed.data.role, passwordHash },
      create: { email: parsed.data.email, name: parsed.data.name, role: parsed.data.role, passwordHash, emailVerified: new Date() },
    });
    revalidatePath("/admin/team");
    return { ok: `${parsed.data.name} can now sign in at /admin-login.` };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not add the team member." };
  }
}

const updateSchema = z.object({
  id: z.string().min(1).max(40),
  role: z.enum([...ROLES, "REMOVE"]),
  password: z.preprocess((v) => (v === "" ? undefined : v), password.optional()),
});

export async function updateTeamMember(_p: TeamState, fd: FormData): Promise<TeamState> {
  try {
    const me = await requireRole("ADMIN");
    const parsed = updateSchema.safeParse({ id: fd.get("id"), role: fd.get("role"), password: fd.get("password") });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    const { id, role, password: pw } = parsed.data;
    if (id === me.id && role !== "ADMIN") return { error: "You can't remove your own admin access." };

    if (role === "REMOVE") {
      // Revoke back-office access; keep the record (orders/history may reference it).
      await db.user.update({ where: { id }, data: { role: "CUSTOMER", passwordHash: null } });
      await db.order.updateMany({ where: { assignedToId: id, status: { in: ["PAID", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY"] } }, data: { assignedToId: null } });
      revalidatePath("/admin/team");
      return { ok: "Access removed. They can no longer sign in to the admin panel." };
    }
    await db.user.update({ where: { id }, data: { role, ...(pw ? { passwordHash: await hash(pw, 12) } : {}) } });
    revalidatePath("/admin/team");
    return { ok: pw ? "Role and password updated." : "Role updated." };
  } catch (err) {
    return { error: err instanceof AppError ? err.message : "Could not update the team member." };
  }
}
