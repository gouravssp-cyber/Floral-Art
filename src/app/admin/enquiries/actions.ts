"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";

export type State = { ok?: string; error?: string };

const schema = z.object({
  id: z.string().min(1).max(40),
  status: z.enum(["NEW", "CONTACTED", "QUOTED", "CLOSED"]),
  adminNotes: z.string().trim().max(1000).optional(),
});

export async function updateEnquiry(_p: State, fd: FormData): Promise<State> {
  try {
    await requireRole("STAFF");
    const parsed = schema.safeParse({ id: fd.get("id"), status: fd.get("status"), adminNotes: fd.get("adminNotes") || undefined });
    if (!parsed.success) return { error: "Invalid update." };
    await db.customOrderRequest.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status, adminNotes: parsed.data.adminNotes ?? null } });
    revalidatePath("/admin/enquiries");
    return { ok: "Enquiry updated." };
  } catch {
    return { error: "Could not update the enquiry." };
  }
}
