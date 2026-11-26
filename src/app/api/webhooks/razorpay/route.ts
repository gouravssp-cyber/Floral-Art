import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { markOrderPaid, markPaymentFailed } from "@/lib/orders";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markRefundProcessed } from "@/lib/refunds";

type RzpPaymentEntity = { id: string; order_id: string; method?: string; status?: string };
type RzpEvent = {
  event: string;
  payload: { payment?: { entity: RzpPaymentEntity }; refund?: { entity: { id: string; payment_id: string; amount: number } } };
};

/**
 * Razorpay webhook — source of truth for payment status.
 * Subscribe in the Razorpay dashboard to: payment.captured, payment.failed, order.paid, refund.processed.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  if (!process.env.RAZORPAY_WEBHOOK_SECRET || !verifyWebhookSignature(raw, signature)) {
    return new Response("Invalid signature", { status: 400 });
  }

  let evt: RzpEvent;
  try {
    evt = JSON.parse(raw) as RzpEvent;
  } catch {
    return new Response("Bad payload", { status: 400 });
  }

  // Deduplicate retries by event id.
  const eventId = req.headers.get("x-razorpay-event-id");
  if (eventId) {
    try {
      await db.paymentEvent.create({ data: { id: eventId, event: evt.event, payload: evt as unknown as Prisma.InputJsonValue } });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        return Response.json({ ok: true, duplicate: true });
      }
      throw err;
    }
  }

  try {
    const payment = evt.payload.payment?.entity;
    switch (evt.event) {
      case "payment.captured":
      case "order.paid":
        if (payment) await markOrderPaid(payment.order_id, payment.id, payment.method);
        break;
      case "payment.failed":
        if (payment) await markPaymentFailed(payment.order_id, payment.id);
        break;
      case "refund.processed": {
        const refund = evt.payload.refund?.entity;
        if (refund) await markRefundProcessed(refund.payment_id, refund.id, refund.amount);
        break;
      }
    }
  } catch (err) {
    console.error("Webhook handling failed", evt.event, err);
    // Let Razorpay retry: remove the dedupe marker so the retry is processed.
    if (eventId) await db.paymentEvent.delete({ where: { id: eventId } }).catch(() => {});
    return new Response("Handler error", { status: 500 });
  }

  return Response.json({ ok: true });
}
