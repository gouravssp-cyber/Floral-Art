---
name: razorpay-flow
description: Implement or change anything touching Razorpay payments, refunds, webhooks or order payment status in Floral Art.
---

# Razorpay flow rules

Follow `docs/ARCHITECTURE.md` §4.

- Create order: server computes amount (paise) from DB → `razorpay.orders.create({ amount, currency: "INR", receipt: orderNo, notes: { orderId } })` → save `Payment(status=CREATED)`.
- Client: load `https://checkout.razorpay.com/v1/checkout.js`, open with `order_id` + `NEXT_PUBLIC_RAZORPAY_KEY_ID`; prefill name/phone/email.
- Verify (`/api/checkout/verify`): HMAC-SHA256 of `${razorpay_order_id}|${razorpay_payment_id}` with `RAZORPAY_KEY_SECRET`, compare with `crypto.timingSafeEqual`.
- Webhook (`/api/webhooks/razorpay`): read **raw body**, verify `x-razorpay-signature` with `RAZORPAY_WEBHOOK_SECRET`; dedupe by `x-razorpay-event-id` in `PaymentEvent`; handle `payment.captured`, `order.paid`, `payment.failed`, `refund.processed`.
- `markOrderPaid(razorpayOrderId)` runs in a Prisma transaction, is idempotent, commits reserved stock, issues the GST invoice number, and enqueues the confirmation email.
- Refunds only from admin (ADMIN role), with confirmation dialog.
- Test with Razorpay **test mode** keys only; never use live keys locally.
- Use Context7 / Razorpay docs to confirm SDK method names before writing code.
