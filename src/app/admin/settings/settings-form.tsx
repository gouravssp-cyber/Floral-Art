"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveSettings, type SettingsState } from "./actions";

type Values = Record<string, string>;

function Field({ name, label, hint, values, ...rest }: { name: string; label: string; hint?: string; values: Values } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} defaultValue={values[name]} {...rest} />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SettingsForm({ values }: { values: Values }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, {});
  useEffect(() => {
    if (state.ok) toast.success(state.ok);
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={action} className="space-y-4">
      <section className="grid gap-4 rounded-card border border-border bg-card p-4 sm:grid-cols-2">
        <h2 className="font-sans font-semibold sm:col-span-2">Delivery &amp; checkout</h2>
        <Field name="sameDayCutoff" label="Same-day cut-off time" hint="24-hour time, e.g. 14:00. Orders after this go to the next day." values={values} />
        <Field name="maxDaysAhead" label="Book up to (days ahead)" inputMode="numeric" values={values} />
        <Field name="pendingPaymentMinutes" label="Unpaid orders expire after (minutes)" inputMode="numeric" values={values} />
        <div className="space-y-1.5">
          <Label htmlFor="codEnabled">Cash on delivery</Label>
          <select id="codEnabled" name="codEnabled" defaultValue={values.codEnabled ?? "1"} className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm">
            <option value="1">Available</option>
            <option value="0">Turned off</option>
          </select>
        </div>
        <Field name="codMaxOrder" label="Cash on delivery limit (₹)" hint="Orders above this must be paid online. Wholesale orders are always online." inputMode="numeric" values={values} />
      </section>

      <section className="grid gap-4 rounded-card border border-border bg-card p-4 sm:grid-cols-2">
        <h2 className="font-sans font-semibold sm:col-span-2">Festive decoration</h2>
        <div className="space-y-1.5">
          <Label htmlFor="festiveTheme">Christmas snow &amp; garland</Label>
          <select id="festiveTheme" name="festiveTheme" defaultValue={values.festiveTheme ?? "auto"} className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm">
            <option value="auto">Automatic (1 December – 6 January)</option>
            <option value="on">Always on</option>
            <option value="off">Off</option>
          </select>
          <p className="text-xs text-muted-foreground">Garland at the top of the shop and gentle falling snow. Shoppers can switch the snow off with the snowflake button.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="festiveIntro">Christmas welcome animation</Label>
          <select id="festiveIntro" name="festiveIntro" defaultValue={values.festiveIntro ?? "1"} className="h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm">
            <option value="1">Show on the home page</option>
            <option value="0">Off</option>
          </select>
          <p className="text-xs text-muted-foreground">About 7 seconds with a Skip button; once per visit; only while the Christmas decoration is showing.</p>
        </div>
      </section>

      <section className="grid gap-4 rounded-card border border-border bg-card p-4 sm:grid-cols-2">
        <h2 className="font-sans font-semibold sm:col-span-2">Business &amp; GST invoices</h2>
        <Field name="businessName" label="Legal business name" values={values} />
        <Field name="sellerGstin" label="GSTIN" maxLength={15} placeholder="15 characters" values={values} />
        <Field name="sellerPan" label="PAN" maxLength={10} placeholder="10 characters" hint="Printed on tax invoices." values={values} />
        <Field name="sellerStateCode" label="GST state code" hint="07 = Delhi, 06 = Haryana. Decides CGST+SGST vs IGST." maxLength={2} values={values} />
        <Field name="invoicePrefix" label="Invoice number prefix" hint="Invoices look like FA/2026-27/0001" maxLength={6} values={values} />
        <Field name="businessPhone" label="Customer care mobile" hint="Shown on the website header, footer and contact page." inputMode="tel" values={values} />
        <Field name="businessWhatsapp" label="WhatsApp number" hint="Leave empty to use the mobile number." inputMode="tel" values={values} />
        <Field name="businessLandline" label="Landline" inputMode="tel" values={values} />
        <Field name="businessEmail" label="Customer care email" type="email" values={values} />
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="businessAddress">Registered / main shop address (printed on invoices)</Label>
          <Textarea id="businessAddress" name="businessAddress" defaultValue={values.businessAddress} rows={3} maxLength={400} />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="branchAddress">Branch address</Label>
          <Textarea id="branchAddress" name="branchAddress" defaultValue={values.branchAddress} rows={2} maxLength={400} />
        </div>
      </section>

      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save settings"}</Button>
    </form>
  );
}
