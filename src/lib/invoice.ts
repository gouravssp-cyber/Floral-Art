import "server-only";
import { db } from "@/lib/db";
import { gstStateName } from "@/lib/india-states";
import { getSettings } from "@/lib/settings";
import type { AddressInput } from "@/lib/validators/checkout";

/** A tax row printed under the items, e.g. "CGST @ 9%" or "IGST @ 18%". */
export type InvoiceTaxRow = { label: string; ratePct: number; amount: number };

/**
 * Everything a GST tax invoice needs for one order, or null when the order has no invoice yet
 * (invoice numbers are issued only when an order is paid / placed as COD).
 * Seller identity (name, GSTIN, PAN, address) comes from Admin → Settings — never from code.
 */
export async function getInvoice(orderNo: string) {
  const order = await db.order.findUnique({
    where: { orderNo },
    include: { items: true, slot: { select: { label: true } }, user: { select: { name: true, email: true, businessName: true } } },
  });
  if (!order?.invoiceNo || !order.invoicedAt) return null;

  const s = await getSettings(["businessName", "businessAddress", "businessEmail", "businessPhone", "sellerGstin", "sellerPan", "sellerStateCode"]);
  const addr = order.shippingAddress as unknown as AddressInput;
  const sameState = !order.igst;

  // Taxable value = what was charged minus the GST inside it (prices are usually GST-inclusive).
  const lines = order.items.map((it) => {
    const taxable = it.lineTotal - it.taxAmount;
    return {
      id: it.id,
      description: `${it.productName}${it.variantName && it.variantName !== "Standard" ? ` (${it.variantName})` : ""}`,
      hsn: it.hsnCode ?? "",
      quantity: it.quantity,
      rate: Math.round(taxable / it.quantity),
      per: it.variantName && /stem|bunch|piece|kg|pc/i.test(it.variantName) ? it.variantName.replace(/^per\s+/i, "") : "Nos",
      amount: taxable,
      ratePct: it.gstRateBp / 100,
      tax: it.taxAmount,
    };
  });

  // Group GST by rate. Same state → CGST + SGST (half each), otherwise IGST.
  const byRate = new Map<number, number>();
  for (const l of lines) if (l.tax > 0) byRate.set(l.ratePct, (byRate.get(l.ratePct) ?? 0) + l.tax);
  const taxRows: InvoiceTaxRow[] = [];
  let cgstLeft = order.cgst;
  const rates = [...byRate.keys()].sort((a, b) => a - b);
  rates.forEach((rate, i) => {
    const tax = byRate.get(rate)!;
    if (!sameState) {
      taxRows.push({ label: "IGST", ratePct: rate, amount: tax });
      return;
    }
    // Keep the printed halves adding up exactly to the order's stored CGST / SGST.
    const cgst = i === rates.length - 1 ? cgstLeft : Math.floor(tax / 2);
    cgstLeft -= cgst;
    taxRows.push({ label: "CGST", ratePct: rate / 2, amount: cgst }, { label: "SGST", ratePct: rate / 2, amount: tax - cgst });
  });

  return {
    invoiceNo: order.invoiceNo,
    invoiceDate: order.invoicedAt,
    orderNo: order.orderNo,
    orderDate: order.createdAt,
    deliveryDate: order.deliveryDate,
    slot: order.slot?.label ?? "",
    paymentTerms:
      order.paymentMethod === "COD" ? (order.codCollectedAt ? "Cash on delivery (paid)" : "Cash on delivery") : "Paid online (Razorpay)",
    seller: {
      name: s.businessName,
      address: s.businessAddress,
      email: s.businessEmail,
      phone: s.businessPhone,
      gstin: s.sellerGstin,
      pan: s.sellerPan,
      stateCode: s.sellerStateCode,
      stateName: gstStateName(s.sellerStateCode),
    },
    buyer: {
      name: order.user.businessName || order.user.name || addr.name,
      email: order.user.email ?? "",
      gstin: order.gstin ?? "",
    },
    shipTo: {
      name: addr.name,
      phone: addr.phone,
      address: [addr.line1, addr.line2, `${addr.city}, ${addr.state} ${addr.pincode}`].filter(Boolean).join(", "),
      city: addr.city,
    },
    placeOfSupply: { code: order.placeOfSupply ?? addr.stateCode, name: gstStateName(order.placeOfSupply ?? addr.stateCode) || addr.state },
    lines,
    taxRows,
    deliveryFee: order.deliveryFee,
    discount: order.discount,
    totalQty: lines.reduce((n, l) => n + l.quantity, 0),
    tax: order.tax,
    total: order.total,
  };
}

export type Invoice = NonNullable<Awaited<ReturnType<typeof getInvoice>>>;
