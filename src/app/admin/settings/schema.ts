import { z } from "zod";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM, e.g. 14:00");

export const settingsSchema = z.object({
  sameDayCutoff: time,
  sellerStateCode: z.string().regex(/^\d{2}$/, "State code is 2 digits, e.g. 07 for Delhi"),
  invoicePrefix: z.string().trim().regex(/^[A-Z0-9]{1,6}$/, "Invoice prefix: 1–6 capital letters/numbers"),
  pendingPaymentMinutes: z.coerce.number().int().min(10).max(240),
  maxDaysAhead: z.coerce.number().int().min(1).max(120),
  codEnabled: z.enum(["0", "1"]),
  codMaxOrder: z.coerce.number().int().min(0).max(1_000_000),
  businessName: z.string().trim().max(120),
  businessPhone: z.string().trim().max(20),
  businessWhatsapp: z.string().trim().max(20),
  businessLandline: z.string().trim().max(20),
  businessEmail: z.string().trim().toLowerCase().regex(/^$|^[^@\s]+@[^@\s]+\.[^@\s]+$/, "Enter a valid email"),
  businessAddress: z.string().trim().max(400),
  branchAddress: z.string().trim().max(400),
  sellerGstin: z.string().trim().toUpperCase().regex(/^$|^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "GSTIN looks invalid"),
  sellerPan: z.string().trim().toUpperCase().regex(/^$|^[A-Z]{5}\d{4}[A-Z]$/, "PAN looks invalid (e.g. ABCDE1234F)"),
  festiveTheme: z.enum(["auto", "on", "off"]),
  festiveIntro: z.enum(["0", "1"]),
});

export const SETTING_KEYS = Object.keys(settingsSchema.shape) as (keyof z.infer<typeof settingsSchema>)[];
