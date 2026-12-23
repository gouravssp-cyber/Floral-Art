"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { SETTING_KEYS, settingsSchema } from "./schema";

export type SettingsState = { ok?: string; error?: string };

/** Admin only — these change pricing, tax and invoices. */
export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  try {
    await requireRole("ADMIN");
    const parsed = settingsSchema.safeParse(Object.fromEntries(SETTING_KEYS.map((k) => [k, formData.get(k) ?? ""])));
    if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the settings." };
    await db.$transaction(
      Object.entries(parsed.data).map(([key, value]) =>
        db.setting.upsert({ where: { key }, update: { value: String(value) }, create: { key, value: String(value) } }),
      ),
    );
    revalidatePath("/admin/settings");
    // Contact details and the festive decoration show on every storefront page.
    revalidatePath("/", "layout");
    return { ok: "Settings saved." };
  } catch {
    return { error: "Could not save settings." };
  }
}
