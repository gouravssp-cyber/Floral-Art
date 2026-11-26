"use server";

import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { getContactInfo } from "@/lib/settings";

export type EnquiryState = { ok?: string; error?: string };

const KINDS = ["Bouquet", "Arrangement", "Event / wedding decor", "Bulk / wholesale", "Something else"] as const;

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  phone: z.string().transform((s) => s.replace(/\D/g, "").slice(-10)).pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email")]).optional(),
  kind: z.enum(KINDS),
  occasion: z.string().trim().max(80).optional(),
  budget: z.string().trim().max(40).optional(),
  neededOn: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]).optional(),
  pincode: z.union([z.literal(""), z.string().regex(/^\d{6}$/, "Pincode is 6 digits")]).optional(),
  details: z.string().trim().min(10, "Tell us a little about what you'd like (at least 10 characters)").max(3000),
  website: z.string().max(0).optional(), // honeypot — must stay empty
});

export async function submitCustomOrder(_p: EnquiryState, fd: FormData): Promise<EnquiryState> {
  const parsed = schema.safeParse(Object.fromEntries(["name", "phone", "email", "kind", "occasion", "budget", "neededOn", "pincode", "details", "website"].map((k) => [k, fd.get(k) ?? undefined])));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const d = parsed.data;
  const session = await auth();

  // Basic flood protection: max 3 enquiries per phone number per hour.
  const recent = await db.customOrderRequest.count({ where: { phone: d.phone, createdAt: { gt: new Date(Date.now() - 3_600_000) } } });
  if (recent >= 3) return { error: "We've received your requests — our team will contact you shortly." };

  const req = await db.customOrderRequest.create({
    data: {
      name: d.name,
      phone: d.phone,
      email: d.email || null,
      kind: d.kind,
      occasion: d.occasion || null,
      budget: d.budget || null,
      neededOn: d.neededOn ? new Date(`${d.neededOn}T00:00:00.000Z`) : null,
      pincode: d.pincode || null,
      details: d.details,
      userId: session?.user?.id ?? null,
    },
  });

  // Notify the shop (never blocks the customer if email fails).
  const contact = await getContactInfo();
  const to = contact.email || process.env.SMTP_USER;
  if (to) {
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const lines = [
      `New custom order request`,
      `Type: ${d.kind}`,
      `Name: ${d.name}`,
      `Phone: ${d.phone}`,
      d.email ? `Email: ${d.email}` : "",
      d.occasion ? `Occasion: ${d.occasion}` : "",
      d.budget ? `Budget: ${d.budget}` : "",
      d.neededOn ? `Needed on: ${d.neededOn}` : "",
      d.pincode ? `Pincode: ${d.pincode}` : "",
      "",
      d.details,
      "",
      `Open in admin: ${site}/admin/enquiries`,
    ].filter(Boolean);
    await sendMail({ to, subject: `Custom order request — ${d.kind} — ${d.name}`, text: lines.join("\n"), html: `<pre style="font-family:Arial,sans-serif;white-space:pre-wrap">${lines.join("\n").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</pre>` }).catch((e) =>
      console.error("Enquiry email failed", req.id, e),
    );
  }
  return { ok: "Thank you! Our florists will contact you within a few hours (9 AM – 8 PM)." };
}
