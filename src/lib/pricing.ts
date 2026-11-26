import "server-only";
import type { CustomerType } from "@prisma/client";
import { db } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { splitGst } from "@/lib/money";
import type { CartItemInput } from "@/lib/validators/checkout";

/**
 * Server-side pricing — the ONLY place prices, discounts and GST are calculated.
 * All amounts are integer paise. Product prices are GST-inclusive when `priceIncludesGst`.
 * Delivery fee is treated as GST-free for now — confirm treatment with the CA.
 */

export type PricedLine = {
  variantId: string;
  productName: string;
  variantName: string;
  hsnCode: string | null;
  gstRateBp: number;
  unitPrice: number; // paise, as charged (GST-inclusive)
  quantity: number;
  lineTotal: number; // after discount share, GST-inclusive
  taxAmount: number; // GST contained in lineTotal
};

export type Quote = {
  customerType: CustomerType;
  lines: PricedLine[];
  subtotal: number; // before discount
  discount: number;
  deliveryFee: number;
  tax: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  couponId: string | null;
};

type QuoteInput = {
  items: CartItemInput[];
  isWholesale: boolean;
  couponCode?: string;
  deliveryFee: number;
  sameState: boolean;
};

/** GST contained in a GST-inclusive amount. */
function inclusiveTax(amount: number, rateBp: number): number {
  if (rateBp <= 0) return 0;
  return amount - Math.round((amount * 10_000) / (10_000 + rateBp));
}

/** GST to add on top of an exclusive amount. */
function exclusiveTax(amount: number, rateBp: number): number {
  return Math.round((amount * rateBp) / 10_000);
}

export async function quote({ items, isWholesale, couponCode, deliveryFee, sameState }: QuoteInput): Promise<Quote> {
  // Merge duplicate variants.
  const qty = new Map<string, number>();
  for (const it of items) qty.set(it.variantId, (qty.get(it.variantId) ?? 0) + it.quantity);

  const variants = await db.productVariant.findMany({
    where: { id: { in: [...qty.keys()] }, isActive: true, product: { isActive: true } },
    include: { product: true, priceTiers: { orderBy: { minQty: "desc" } } },
  });
  if (variants.length !== qty.size) throw new AppError("Some items in your cart are no longer available.", 409, "ITEM_UNAVAILABLE");

  const raw = variants.map((v) => {
    const quantity = qty.get(v.id)!;
    let unit = v.priceRetail;
    if (isWholesale && v.priceWholesale != null && quantity >= v.minQtyWholesale) {
      const tier = v.priceTiers.find((t) => quantity >= t.minQty);
      unit = tier ? tier.price : v.priceWholesale;
    }
    const gross = unit * quantity;
    return { v, quantity, unit, gross };
  });

  const subtotal = raw.reduce((s, r) => s + r.gross, 0);

  // Coupon
  let discount = 0;
  let couponId: string | null = null;
  if (couponCode) {
    const now = new Date();
    const c = await db.coupon.findUnique({ where: { code: couponCode } });
    const valid =
      c &&
      c.isActive &&
      (!c.validFrom || c.validFrom <= now) &&
      (!c.validTo || c.validTo >= now) &&
      (c.usageLimit == null || c.usedCount < c.usageLimit) &&
      subtotal >= c.minOrder;
    if (!valid) throw new AppError("This coupon is not valid for your order.", 422, "COUPON_INVALID");
    discount = c.type === "PERCENT" ? Math.floor((subtotal * c.value) / 100) : c.value;
    if (c.maxDiscount != null) discount = Math.min(discount, c.maxDiscount);
    discount = Math.min(discount, subtotal);
    couponId = c.id;
  }

  // Spread discount across lines proportionally (remainder on the last line), then compute GST per line.
  let remaining = discount;
  const lines: PricedLine[] = raw.map((r, i) => {
    const share = i === raw.length - 1 ? remaining : Math.floor((discount * r.gross) / subtotal);
    remaining -= share;
    const net = r.gross - share;
    const p = r.v.product;
    const taxAmount = p.priceIncludesGst ? inclusiveTax(net, p.gstRateBp) : exclusiveTax(net, p.gstRateBp);
    return {
      variantId: r.v.id,
      productName: p.name,
      variantName: r.v.name,
      hsnCode: p.hsnCode,
      gstRateBp: p.gstRateBp,
      unitPrice: r.unit,
      quantity: r.quantity,
      lineTotal: p.priceIncludesGst ? net : net + taxAmount,
      taxAmount,
    };
  });

  const tax = lines.reduce((s, l) => s + l.taxAmount, 0);
  const itemsTotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const { cgst, sgst, igst } = splitGst(tax, sameState);

  return {
    customerType: isWholesale ? "WHOLESALE" : "RETAIL",
    lines,
    subtotal,
    discount,
    deliveryFee,
    tax,
    cgst,
    sgst,
    igst,
    total: itemsTotal + deliveryFee,
    couponId,
  };
}
