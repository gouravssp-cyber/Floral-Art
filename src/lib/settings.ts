import "server-only";
import { db } from "@/lib/db";

/** Business settings editable from Admin → Settings (Setting table), with safe defaults. */
const DEFAULTS = {
  sameDayCutoff: "14:00",
  sellerStateCode: "07", // Delhi
  invoicePrefix: "FA",
  pendingPaymentMinutes: "30",
  maxDaysAhead: "30",
  codEnabled: "1",
  codMaxOrder: "5000", // rupees
  businessName: "Floral Art",
  businessPhone: "",
  businessWhatsapp: "",
  businessLandline: "",
  businessEmail: "",
  businessAddress: "",
  branchAddress: "",
  sellerGstin: "",
  sellerPan: "",
  festiveTheme: "auto", // auto = Christmas decoration 1 Dec–6 Jan; on; off
  festiveIntro: "1", // home-page Christmas intro (only while the decoration is showing)
} as const;

/** Public contact details for the storefront (header, footer, contact page, WhatsApp button). */
export async function getContactInfo() {
  const s = await getSettings(["businessName", "businessPhone", "businessWhatsapp", "businessLandline", "businessEmail", "businessAddress", "branchAddress"]);
  const digits = (v: string) => v.replace(/\D/g, "");
  const phone = digits(s.businessPhone);
  const whatsapp = digits(s.businessWhatsapp) || phone;
  return {
    name: s.businessName,
    phone: s.businessPhone,
    phoneHref: phone ? `tel:+91${phone.slice(-10)}` : "",
    whatsappHref: whatsapp ? `https://wa.me/91${whatsapp.slice(-10)}` : "",
    landline: s.businessLandline,
    email: s.businessEmail,
    address: s.businessAddress,
    branch: s.branchAddress,
  };
}
export type ContactInfo = Awaited<ReturnType<typeof getContactInfo>>;

export type SettingKey = keyof typeof DEFAULTS;

export async function getSetting(key: SettingKey): Promise<string> {
  const row = await db.setting.findUnique({ where: { key } });
  return row?.value ?? DEFAULTS[key];
}

export async function getSettings<K extends SettingKey>(keys: K[]): Promise<Record<K, string>> {
  const rows = await db.setting.findMany({ where: { key: { in: keys } } });
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(keys.map((k) => [k, map.get(k) ?? DEFAULTS[k]])) as Record<K, string>;
}
