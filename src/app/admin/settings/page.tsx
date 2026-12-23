import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { SETTING_KEYS } from "./schema";
import { SettingsForm } from "./settings-form";

export const metadata = { title: "Settings" };

const DEFAULTS: Record<string, string> = {
  sameDayCutoff: "14:00",
  sellerStateCode: "07",
  invoicePrefix: "FA",
  pendingPaymentMinutes: "30",
  maxDaysAhead: "30",
  codEnabled: "1",
  codMaxOrder: "5000",
  festiveTheme: "auto",
  festiveIntro: "1",
};

export default async function AdminSettings() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/admin");

  const rows = await db.setting.findMany({ where: { key: { in: SETTING_KEYS } } });
  const values: Record<string, string> = { ...DEFAULTS, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) };

  return (
    <div className="space-y-4">
      <h1 className="font-sans text-2xl font-semibold">Settings</h1>
      <SettingsForm values={values} />
    </div>
  );
}
