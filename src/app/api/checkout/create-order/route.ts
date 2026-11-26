import { requireCustomer } from "@/lib/authz";
import { AppError, toErrorResponse } from "@/lib/errors";
import { createOrder } from "@/lib/orders";
import { checkoutSchema } from "@/lib/validators/checkout";

/**
 * POST — ONLINE: create a PENDING_PAYMENT order + Razorpay order. COD: place the order directly (no Razorpay).
 * Client sends only IDs/quantities, never prices.
 */
export async function POST(req: Request) {
  try {
    const user = await requireCustomer();
    const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new AppError(parsed.error.issues[0]?.message ?? "Invalid checkout details.", 422, "VALIDATION");

    const { order, razorpayOrderId } = await createOrder(user.id, parsed.data);
    return Response.json({
      orderNo: order.orderNo,
      paymentMethod: order.paymentMethod,
      amount: order.total,
      currency: "INR",
      razorpayOrderId,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      prefill: { name: user.name ?? undefined, email: user.email ?? undefined },
    });
  } catch (err) {
    return toErrorResponse(err);
  }
}
