"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";

export type DeliveryState = { ok?: string; error?: string };

const rupees = z.coerce.number().min(0).max(100_000);
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Times use HH:MM, e.g. 14:00");

function done(msg: string): DeliveryState {
  revalidatePath("/admin/delivery");
  revalidatePath("/delivery-information");
  return { ok: msg };
}
function fail(err: unknown, fallback: string): DeliveryState {
  if (err instanceof AppError) return { error: err.message };
  console.error(err);
  return { error: fallback };
}

const zoneSchema = z.object({
  id: z.string().max(40).optional(),
  name: z.string().trim().min(2, "Zone name is required").max(60),
  pincodes: z.string().trim().min(1, "Add at least one pincode").max(5000),
  fee: rupees,
  sameDay: z.boolean(),
  isActive: z.boolean(),
});

export async function saveZone(_p: DeliveryState, fd: FormData): Promise<DeliveryState> {
  try {
    await requireRole("ADMIN");
    const parsed = zoneSchema.safeParse({
      id: fd.get("id") || undefined,
      name: fd.get("name"),
      pincodes: fd.get("pincodes"),
      fee: fd.get("fee") || 0,
      sameDay: fd.get("sameDay") === "on",
      isActive: fd.get("isActive") === "on",
    });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    const pins = parsed.data.pincodes.split(/[\s,]+/).map((p) => p.trim()).filter(Boolean);
    const bad = pins.find((p) => !/^\d{6}$/.test(p) && !/^\d{1,5}\*$/.test(p));
    if (bad) return { error: `"${bad}" isn't a pincode. Use 6 digits, or a prefix like 110* for a whole area.` };
    const data = { name: parsed.data.name, pincodes: pins, fee: Math.round(parsed.data.fee * 100), sameDay: parsed.data.sameDay, isActive: parsed.data.isActive };
    if (parsed.data.id) await db.deliveryZone.update({ where: { id: parsed.data.id }, data });
    else await db.deliveryZone.create({ data });
    return done("Delivery zone saved.");
  } catch (err) {
    return fail(err, "Could not save the zone.");
  }
}

const slotSchema = z.object({
  id: z.string().max(40).optional(),
  label: z.string().trim().min(2, "Slot name is required").max(60),
  startTime: hhmm,
  endTime: hhmm,
  cutoffTime: hhmm,
  capacity: z.coerce.number().int().min(0).max(10_000),
  extraFee: rupees,
  isActive: z.boolean(),
});

export async function saveSlot(_p: DeliveryState, fd: FormData): Promise<DeliveryState> {
  try {
    await requireRole("ADMIN");
    const parsed = slotSchema.safeParse({
      id: fd.get("id") || undefined,
      label: fd.get("label"),
      startTime: fd.get("startTime"),
      endTime: fd.get("endTime"),
      cutoffTime: fd.get("cutoffTime"),
      capacity: fd.get("capacity"),
      extraFee: fd.get("extraFee") || 0,
      isActive: fd.get("isActive") === "on",
    });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    const { id, extraFee, ...rest } = parsed.data;
    const data = { ...rest, extraFee: Math.round(extraFee * 100) };
    if (id) await db.deliverySlot.update({ where: { id }, data });
    else await db.deliverySlot.create({ data });
    return done("Time slot saved.");
  } catch (err) {
    return fail(err, "Could not save the slot.");
  }
}

const blackoutSchema = z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"), reason: z.string().trim().max(120).optional() });

export async function addBlackout(_p: DeliveryState, fd: FormData): Promise<DeliveryState> {
  try {
    await requireRole("ADMIN");
    const parsed = blackoutSchema.safeParse({ date: fd.get("date"), reason: fd.get("reason") || undefined });
    if (!parsed.success) return { error: parsed.error.issues[0]?.message };
    const date = new Date(`${parsed.data.date}T00:00:00.000Z`);
    await db.blackoutDate.upsert({ where: { date }, update: { reason: parsed.data.reason }, create: { date, reason: parsed.data.reason } });
    return done("Closed date added. No deliveries can be booked on it.");
  } catch (err) {
    return fail(err, "Could not add the date.");
  }
}

export async function removeBlackout(_p: DeliveryState, fd: FormData): Promise<DeliveryState> {
  try {
    await requireRole("ADMIN");
    const id = z.string().min(1).max(40).parse(fd.get("id"));
    await db.blackoutDate.delete({ where: { id } });
    return done("Closed date removed.");
  } catch (err) {
    return fail(err, "Could not remove the date.");
  }
}
