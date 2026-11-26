import { requireCustomer } from "@/lib/authz";
import { db } from "@/lib/db";
import { AppError, toErrorResponse } from "@/lib/errors";
import { markOrderPaid } from "@/lib/orders";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { verifyPaymentSchema } from "@/lib/validators/checkout";

/**
 * POST — called by Checkout.js `handler` after payment for fast confirmation.
 * The webhook is still the source of truth; both paths use the idempotent markOrderPaid.
 */
export async function POST(req: Request) {
  try {
    const user = await requireCustomer();
    const parsed = verifyPaymentSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) throw new AppError("Invalid payment response.", 422, "VALIDATION");
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;

    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      throw new AppError("Payment verification failed.", 400, "BAD_SIGNATURE");
    }

    const payment = await db.payment.findUnique({ where: { razorpayOrderId: razorpay_order_id }, include: { order: true } });
    if (!payment || payment.order.userId !== user.id) throw new AppError("Order not found.", 404, "NOT_FOUND");

    const order = await markOrderPaid(razorpay_order_id, razorpay_payment_id);
    return Response.json({ orderNo: order.orderNo, status: order.status });
  } catch (err) {
    return toErrorResponse(err);
  }
}
