import "server-only";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mail";
import { formatINR } from "@/lib/money";
import { getContactInfo } from "@/lib/settings";
import type { AddressInput } from "@/lib/validators/checkout";

/**
 * Customer emails for order events. Never throws — a failed email must not break payment or status changes.
 * Sent to the account email of the person who placed the order.
 */
type Kind = "PAID" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED" | "REFUND_PENDING" | "REFUNDED";

const SUBJECT: Record<Kind, (no: string) => string> = {
  PAID: (no) => `Order confirmed — ${no}`,
  OUT_FOR_DELIVERY: (no) => `Your flowers are on the way — ${no}`,
  DELIVERED: (no) => `Delivered — ${no}`,
  CANCELLED: (no) => `Order cancelled — ${no}`,
  REFUND_PENDING: (no) => `Refund started — ${no}`,
  REFUNDED: (no) => `Refund completed — ${no}`,
};

const HEADLINE: Record<Kind, string> = {
  PAID: "Thank you! Your order is confirmed.",
  OUT_FOR_DELIVERY: "Your flowers are out for delivery.",
  DELIVERED: "Your flowers have been delivered.",
  CANCELLED: "Your order has been cancelled.",
  REFUND_PENDING: "We've started your refund.",
  REFUNDED: "Your refund is complete.",
};

const BODY: Record<Kind, string> = {
  PAID: "Our florists will prepare your flowers fresh for the delivery date below.",
  OUT_FOR_DELIVERY: "Our delivery team is on the way. Please keep the recipient's phone reachable.",
  DELIVERED: "We hope they loved them. Thank you for choosing Floral Art.",
  CANCELLED: "If you paid for this order, any refund will be processed to your original payment method.",
  REFUND_PENDING: "The refund has been sent to Razorpay. It usually reaches your account within 5–7 working days.",
  REFUNDED: "The refund has been processed to your original payment method.",
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function isNotifiable(status: OrderStatus): status is Kind {
  return status in SUBJECT;
}

export async function sendOrderEmail(orderId: string, kind: Kind): Promise<void> {
  try {
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: { items: true, user: { select: { email: true } }, slot: { select: { label: true } }, payments: { select: { refundAmount: true } } },
    });
    if (!order?.user.email) return;
    const contact = await getContactInfo();
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const url = `${site}/order/${order.orderNo}`;
    const addr = order.shippingAddress as unknown as AddressInput;
    const date = order.deliveryDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
    const refund = order.payments.find((p) => p.refundAmount)?.refundAmount;

    const itemsText = order.items.map((i) => `- ${i.productName} (${i.variantName}) × ${i.quantity}: ${formatINR(i.lineTotal)}`).join("\n");
    const text = [
      HEADLINE[kind],
      BODY[kind],
      "",
      `Order: ${order.orderNo}`,
      `Delivery: ${date}${order.slot ? `, ${order.slot.label}` : ""}`,
      `To: ${addr.name}, ${addr.line1}, ${addr.city} ${addr.pincode}`,
      "",
      itemsText,
      `Total: ${formatINR(order.total)}`,
      refund ? `Refund: ${formatINR(refund)}` : "",
      "",
      `View your order: ${url}`,
      contact.phone ? `Questions? Call or WhatsApp ${contact.phone}` : "",
    ].filter((l) => l !== undefined).join("\n");

    const rows = order.items
      .map((i) => `<tr><td style="padding:6px 0">${esc(i.productName)} <span style="color:#6f7263">(${esc(i.variantName)}) × ${i.quantity}</span></td><td style="padding:6px 0;text-align:right">${formatINR(i.lineTotal)}</td></tr>`)
      .join("");
    const html = `<!doctype html><html><body style="margin:0;background:#fcfbf7;font-family:Arial,Helvetica,sans-serif;color:#2b2e22">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border:1px solid #e4e6da;border-radius:12px">
<tr><td style="padding:26px 28px 6px;text-align:center"><div style="font-family:Georgia,serif;font-size:28px;color:#6b7548">Floral Art</div><div style="font-size:11px;letter-spacing:4px;color:#6f7263">FLOWERS &amp; DECOR</div></td></tr>
<tr><td style="padding:14px 28px">
<h1 style="font-size:20px;margin:0 0 8px">${HEADLINE[kind]}</h1>
<p style="margin:0 0 16px;color:#6f7263;font-size:14px">${BODY[kind]}</p>
<p style="margin:0;font-size:14px"><strong>Order</strong> ${esc(order.orderNo)}<br><strong>Delivery</strong> ${esc(date)}${order.slot ? `, ${esc(order.slot.label)}` : ""}<br><strong>To</strong> ${esc(addr.name)}, ${esc(addr.line1)}, ${esc(addr.city)} ${esc(addr.pincode)}</p>
<table role="presentation" width="100%" style="margin-top:14px;font-size:14px;border-top:1px solid #e4e6da">${rows}
<tr><td style="padding:8px 0;border-top:1px solid #e4e6da;font-weight:bold">Total</td><td style="padding:8px 0;border-top:1px solid #e4e6da;text-align:right;font-weight:bold">${formatINR(order.total)}</td></tr>
${refund ? `<tr><td style="padding:4px 0">Refund</td><td style="padding:4px 0;text-align:right">${formatINR(refund)}</td></tr>` : ""}</table>
<p style="text-align:center;margin:22px 0 6px"><a href="${url}" style="display:inline-block;background:#6b7548;color:#fff;text-decoration:none;padding:12px 26px;border-radius:999px;font-size:14px;font-weight:bold">View your order</a></p>
</td></tr>
<tr><td style="padding:14px 28px 22px;text-align:center;font-size:12px;color:#6f7263;border-top:1px solid #e4e6da">${contact.phone ? `Questions? Call or WhatsApp ${esc(contact.phone)}` : "Thank you for choosing Floral Art"}</td></tr>
</table></td></tr></table></body></html>`;

    await sendMail({ to: order.user.email, subject: SUBJECT[kind](order.orderNo), text, html });
  } catch (err) {
    console.error(`Order email (${kind}) failed for ${orderId}`, err);
  }
}
