import "server-only";
import type { DeliverySlot, DeliveryZone } from "@prisma/client";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { getSettings } from "@/lib/settings";
import { addDays, dateOnly, hhmmToMinutes, nowIst } from "@/lib/time";

/** Statuses that do not occupy a delivery slot. */
const INACTIVE = ["EXPIRED", "FAILED", "CANCELLED", "REFUND_PENDING", "REFUNDED"] as const;

/** Zone pincodes are exact ("110074") or prefix patterns ("110*"). */
function zoneMatches(zone: DeliveryZone, pincode: string): boolean {
  const list = Array.isArray(zone.pincodes) ? (zone.pincodes as unknown[]) : [];
  return list.some((p) => {
    if (typeof p !== "string") return false;
    return p.endsWith("*") ? pincode.startsWith(p.slice(0, -1)) : p === pincode;
  });
}

export async function findZone(pincode: string): Promise<DeliveryZone | null> {
  const zones = await db.deliveryZone.findMany({ where: { isActive: true } });
  // Prefer exact matches over prefix patterns.
  const exact = zones.find((z) => Array.isArray(z.pincodes) && (z.pincodes as unknown[]).includes(pincode));
  return exact ?? zones.find((z) => zoneMatches(z, pincode)) ?? null;
}

export type SlotAvailability = Pick<DeliverySlot, "id" | "label" | "extraFee"> & { available: boolean; reason?: string };

/** Slots for a date with cut-off + capacity applied. */
export async function slotsForDate(deliveryDate: string, zone: DeliveryZone): Promise<SlotAvailability[]> {
  const { sameDayCutoff, maxDaysAhead } = await getSettings(["sameDayCutoff", "maxDaysAhead"]);
  const now = nowIst();
  const lastDate = addDays(now.date, Number(maxDaysAhead));

  if (deliveryDate < now.date || deliveryDate > lastDate) return [];
  const blackout = await db.blackoutDate.findUnique({ where: { date: dateOnly(deliveryDate) } });
  if (blackout) return [];

  const isToday = deliveryDate === now.date;
  if (isToday && !zone.sameDay) return [];

  const slots = await db.deliverySlot.findMany({ where: { isActive: true }, orderBy: { startTime: "asc" } });
  const booked = await db.order.groupBy({
    by: ["slotId"],
    where: { deliveryDate: dateOnly(deliveryDate), status: { notIn: [...INACTIVE] } },
    _count: { _all: true },
  });
  const bookedBySlot = new Map(booked.map((b) => [b.slotId, b._count._all]));

  return slots.map((s) => {
    const base = { id: s.id, label: s.label, extraFee: s.extraFee };
    if (isToday) {
      // Each slot's own cut-off (Admin → Delivery) decides, e.g. 4–9 PM until 2 PM, midnight until 6 PM.
      // The shop-wide same-day cut-off is only a fallback for slots without one — taking the earlier
      // of the two closed every slot after 2 PM, including the evening and midnight slots.
      const cutoff = s.cutoffTime ? hhmmToMinutes(s.cutoffTime) : hhmmToMinutes(sameDayCutoff);
      if (now.minutes >= cutoff) return { ...base, available: false, reason: "Past cut-off time" };
    }
    if ((bookedBySlot.get(s.id) ?? 0) >= s.capacity) return { ...base, available: false, reason: "Fully booked" };
    return { ...base, available: true };
  });
}

/** Throws if the pincode/date/slot combination can't be delivered. Returns zone + slot fees. */
export async function assertDeliverable(pincode: string, deliveryDate: string, slotId: string) {
  const zone = await findZone(pincode);
  if (!zone) throw new AppError("Sorry, we don't deliver to this pincode yet.", 422, "PINCODE_NOT_SERVICEABLE");
  const slots = await slotsForDate(deliveryDate, zone);
  const slot = slots.find((s) => s.id === slotId);
  if (!slot || !slot.available) {
    throw new AppError(slot?.reason ? `Selected slot: ${slot.reason}.` : "Selected delivery slot is not available.", 422, "SLOT_UNAVAILABLE");
  }
  return { zone, slot };
}
