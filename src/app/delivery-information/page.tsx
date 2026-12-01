import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/layout/info-page";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { getSetting } from "@/lib/settings";

const baseMetadata: Metadata = {
  title: "Delivery Information — Same-Day Flower Delivery in Delhi NCR",
  description: "Delivery areas, time slots, same-day cut-off and delivery charges for Floral Art flower orders across Delhi, Gurugram and Noida.",
  alternates: { canonical: "/delivery-information" },
};

export const dynamic = "force-dynamic";

export default async function DeliveryInfoPage() {
  const [zones, slots, cutoff] = await Promise.all([
    db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { fee: "asc" } }),
    db.deliverySlot.findMany({ where: { isActive: true }, orderBy: { startTime: "asc" } }),
    getSetting("sameDayCutoff"),
  ]);
  const [h, m] = cutoff.split(":").map(Number);
  const cutoffLabel = new Date(2000, 0, 1, h, m).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

  return (
    <InfoPage eyebrow="HELP" title="Delivery information" intro="We deliver with our own team across Delhi NCR, so your flowers are handled with care from our studio to the door.">
      <InfoSection title="Where we deliver">
        <div className="overflow-hidden rounded-card border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr><th className="px-4 py-2 font-medium">Area</th><th className="px-4 py-2 font-medium">Same-day</th><th className="px-4 py-2 text-right font-medium">Delivery charge</th></tr></thead>
            <tbody className="divide-y divide-border text-foreground">
              {zones.map((z) => (
                <tr key={z.id}><td className="px-4 py-2">{z.name}</td><td className="px-4 py-2">{z.sameDay ? "Yes" : "Next day"}</td><td className="px-4 py-2 text-right">{z.fee ? formatINR(z.fee) : "Free"}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Enter your pincode on any product page to check delivery to your address.</p>
      </InfoSection>
      <InfoSection title="Time slots">
        <ul>
          {slots.map((s) => <li key={s.id}>{s.label}{s.extraFee ? ` (+${formatINR(s.extraFee)})` : ""}</li>)}
        </ul>
        <p>Same-day delivery is available on orders placed before <strong>{cutoffLabel}</strong>, subject to slot availability. You choose your date and slot at checkout.</p>
      </InfoSection>
      <InfoSection title="Freshness & appearance">
        <p>Flowers are natural and seasonal. Shades, bloom size and wrapping may vary slightly from the photos, but the style and value of your order will always match. If a flower is unavailable we&apos;ll replace it with one of equal or higher value.</p>
      </InfoSection>
      <InfoSection title="If nobody is home">
        <p>Our delivery team will call the recipient. If they can&apos;t be reached, we may leave the order with a neighbour or security desk, or reschedule. Please give an accurate phone number at checkout.</p>
      </InfoSection>
      <InfoSection title="Questions?">
        <p>See our <Link href="/refund-policy">cancellation &amp; refund policy</Link> or <Link href="/contact">contact us</Link>.</p>
      </InfoSection>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/delivery-information", baseMetadata);
