import { z } from "zod";
import { findZone, slotsForDate } from "@/lib/delivery";
import { AppError, toErrorResponse } from "@/lib/errors";
import { isoDateSchema, pincodeSchema } from "@/lib/validators/checkout";

const querySchema = z.object({ pincode: pincodeSchema, date: isoDateSchema.optional() });

/** GET /api/delivery/check?pincode=110074&date=2026-11-26 — serviceability + slots for the product page. */
export async function GET(req: Request) {
  try {
    const params = Object.fromEntries(new URL(req.url).searchParams);
    const parsed = querySchema.safeParse(params);
    if (!parsed.success) throw new AppError(parsed.error.issues[0]?.message ?? "Invalid request.", 422, "VALIDATION");

    const zone = await findZone(parsed.data.pincode);
    if (!zone) return Response.json({ serviceable: false });

    const slots = parsed.data.date ? await slotsForDate(parsed.data.date, zone) : undefined;
    return Response.json({ serviceable: true, zone: zone.name, deliveryFee: zone.fee, sameDay: zone.sameDay, slots });
  } catch (err) {
    return toErrorResponse(err);
  }
}
