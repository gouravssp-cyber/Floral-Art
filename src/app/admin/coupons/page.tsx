import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { CouponForm } from "./coupon-form";

export const metadata = { title: "Coupons & offers" };

const ist = (d: Date | null) => (d ? new Date(d.getTime() + 330 * 60_000).toISOString().slice(0, 10) : "");
const rupees = (p: number | null) => (p == null ? "" : String(p / 100));

export default async function CouponsPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/admin");
  const coupons = await db.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-sans text-2xl font-semibold">Coupons &amp; offers</h1>
        <p className="mt-1 text-sm text-muted-foreground">Customers enter codes at checkout. Coupons marked &quot;Show on Offers page&quot; appear at /offers.</p>
      </div>
      <section className="space-y-3 rounded-card border border-border bg-card p-4">
        <h2 className="font-sans font-semibold">Add a coupon</h2>
        <CouponForm />
      </section>
      {coupons.length > 0 && (
        <section className="space-y-3 rounded-card border border-border bg-card p-4">
          <h2 className="font-sans font-semibold">Existing coupons</h2>
          {coupons.map((c) => (
            <CouponForm
              key={c.id}
              coupon={{
                id: c.id, code: c.code, type: c.type, value: c.type === "PERCENT" ? String(c.value) : rupees(c.value), minOrder: c.minOrder ? rupees(c.minOrder) : "",
                maxDiscount: rupees(c.maxDiscount), usageLimit: c.usageLimit ? String(c.usageLimit) : "", validFrom: ist(c.validFrom), validTo: ist(c.validTo),
                isActive: c.isActive, isPublic: c.isPublic, title: c.title ?? "", description: c.description ?? "", usedCount: c.usedCount,
              }}
            />
          ))}
        </section>
      )}
    </div>
  );
}
