import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { findZone } from "@/lib/delivery";
import { AppError, toErrorResponse } from "@/lib/errors";
import { formatINR } from "@/lib/money";
import { quote } from "@/lib/pricing";
import { getSettings } from "@/lib/settings";
import { cartItemSchema, pincodeSchema } from "@/lib/validators/checkout";

const schema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  pincode: pincodeSchema.optional(),
  stateCode: z.string().regex(/^\d{2}$/).optional(),
  slotId: z.string().max(40).optional(),
  couponCode: z.string().trim().toUpperCase().max(30).optional(),
});

/** POST — live order summary for the checkout page. Same pricing code as order creation. */
export async function POST(req: Request) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new AppError("Invalid cart.", 422, "VALIDATION");
    const { items, pincode, stateCode, slotId, couponCode } = parsed.data;

    const session = await auth();
    let isWholesale = false;
    if (session?.user?.id) {
      const u = await db.user.findUnique({ where: { id: session.user.id }, select: { role: true, wholesaleStatus: true } });
      isWholesale = u?.role === "WHOLESALE" && u.wholesaleStatus === "APPROVED";
    }

    let deliveryFee = 0;
    if (pincode) {
      const zone = await findZone(pincode);
      if (!zone) throw new AppError("Sorry, we don't deliver to this pincode yet.", 422, "PINCODE_NOT_SERVICEABLE");
      deliveryFee += zone.fee;
    }
    if (slotId) {
      const slot = await db.deliverySlot.findUnique({ where: { id: slotId }, select: { extraFee: true } });
      deliveryFee += slot?.extraFee ?? 0;
    }

    const { sellerStateCode } = await getSettings(["sellerStateCode"]);
    const q = await quote({ items, isWholesale, couponCode, deliveryFee, sameState: (stateCode ?? sellerStateCode) === sellerStateCode });

    return Response.json({
      ...q,
      lines: q.lines.map((l) => ({ ...l, lineTotalLabel: formatINR(l.lineTotal) })),
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
