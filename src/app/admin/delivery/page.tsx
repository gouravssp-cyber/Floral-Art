import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { BlackoutAdd, BlackoutRemove, SlotForm, ZoneForm } from "./delivery-forms";

export const metadata = { title: "Delivery" };

const rupees = (p: number) => String(p / 100);

export default async function AdminDeliveryPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/admin");

  const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00.000Z");
  const [zones, slots, closed] = await Promise.all([
    db.deliveryZone.findMany({ orderBy: { name: "asc" } }),
    db.deliverySlot.findMany({ orderBy: { startTime: "asc" } }),
    db.blackoutDate.findMany({ where: { date: { gte: today } }, orderBy: { date: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-2xl font-semibold">Delivery</h1>
        <p className="mt-1 text-sm text-muted-foreground">Where you deliver, delivery slots and closed days. Changes apply to checkout immediately.</p>
      </div>

      <section className="space-y-3 rounded-card border border-border bg-card p-4">
        <h2 className="font-sans font-semibold">Delivery zones</h2>
        {zones.map((z) => (
          <ZoneForm
            key={z.id}
            zone={{ id: z.id, name: z.name, pincodes: (Array.isArray(z.pincodes) ? (z.pincodes as string[]) : []).join(", "), fee: rupees(z.fee), sameDay: z.sameDay, isActive: z.isActive }}
          />
        ))}
        <p className="pt-2 text-xs font-medium text-muted-foreground">Add a new zone</p>
        <ZoneForm />
      </section>

      <section className="space-y-3 rounded-card border border-border bg-card p-4">
        <h2 className="font-sans font-semibold">Time slots</h2>
        <p className="text-xs text-muted-foreground">
          &quot;Same-day cut-off&quot; is the latest time a customer can book this slot for today (the overall cut-off in Settings also applies). &quot;Orders/day&quot; is the slot&apos;s capacity.
        </p>
        {slots.map((s) => (
          <SlotForm
            key={s.id}
            slot={{ id: s.id, label: s.label, startTime: s.startTime, endTime: s.endTime, cutoffTime: s.cutoffTime, capacity: String(s.capacity), extraFee: rupees(s.extraFee), isActive: s.isActive }}
          />
        ))}
        <p className="pt-2 text-xs font-medium text-muted-foreground">Add a new slot</p>
        <SlotForm />
      </section>

      <section className="space-y-3 rounded-card border border-border bg-card p-4">
        <h2 className="font-sans font-semibold">Closed dates</h2>
        <p className="text-xs text-muted-foreground">Customers can&apos;t choose these dates for delivery.</p>
        {closed.length > 0 && (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {closed.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-3 py-2 text-sm">
                <span>
                  {c.date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
                  {c.reason && <span className="text-muted-foreground"> — {c.reason}</span>}
                </span>
                <BlackoutRemove id={c.id} />
              </li>
            ))}
          </ul>
        )}
        <BlackoutAdd />
      </section>
    </div>
  );
}
