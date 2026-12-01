import { z } from "zod";

export const pincodeSchema = z.string().regex(/^\d{6}$/, "Enter a valid 6-digit pincode");
const phoneSchema = z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number");
/** Two-digit GST state code, e.g. "07" Delhi, "06" Haryana. */
const stateCodeSchema = z.string().regex(/^\d{2}$/, "Invalid state code");
/** Calendar date "YYYY-MM-DD" (delivery date, in IST). */
export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date");

export const cartItemSchema = z.object({
  variantId: z.string().min(1).max(40),
  quantity: z.number().int().min(1).max(5000),
});

export const addressSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: phoneSchema,
  line1: z.string().trim().min(3).max(160),
  line2: z.string().trim().max(160).optional(),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  stateCode: stateCodeSchema,
  pincode: pincodeSchema,
  // Optional drop pin from the checkout map (India bounds) — riders navigate straight to it.
  lat: z.number().min(6).max(38).optional(),
  lng: z.number().min(68).max(98).optional(),
});

export const checkoutSchema = z.object({
  items: z.array(cartItemSchema).min(1).max(50),
  address: addressSchema,
  deliveryDate: isoDateSchema,
  slotId: z.string().min(1).max(40),
  giftMessage: z.string().trim().max(300).optional(),
  couponCode: z.string().trim().toUpperCase().max(30).optional(),
  paymentMethod: z.enum(["ONLINE", "COD"]).default("ONLINE"),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(1).max(60),
  razorpay_payment_id: z.string().min(1).max(60),
  razorpay_signature: z.string().min(1).max(200),
});

export type CartItemInput = z.infer<typeof cartItemSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
/** Input shape (paymentMethod optional, defaults to ONLINE). */
export type CheckoutInput = z.input<typeof checkoutSchema>;
