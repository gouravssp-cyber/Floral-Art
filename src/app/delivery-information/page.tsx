import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/layout/info-page";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/money";
import { getContactInfo, getSetting } from "@/lib/settings";
import { SITE_URL } from "@/lib/site";

const baseMetadata: Metadata = {
  title: "Delivery Information — Same-Day Flower Delivery in Delhi NCR",
  description:
    "Delivery locations, charges, same-day cut-off, time slots and what happens if a delivery fails, for Floral Art flower orders across Delhi, Gurugram and Noida.",
  alternates: { canonical: "/delivery-information" },
};

export const dynamic = "force-dynamic";

/** "₹99" rather than "₹99.00" for whole-rupee charges on this page. */
const rupees = (paise: number) => formatINR(paise).replace(/\.00$/, "");
const feeLabel = (paise: number) => (paise ? rupees(paise) : "Free delivery");

// Charges, slots and the cut-off come from Admin → Delivery / Settings, so this page always matches checkout.
export default async function DeliveryInfoPage() {
  const [zones, slots, cutoff, contact] = await Promise.all([
    db.deliveryZone.findMany({ where: { isActive: true }, orderBy: { fee: "asc" } }),
    db.deliverySlot.findMany({ where: { isActive: true }, orderBy: { startTime: "asc" } }),
    getSetting("sameDayCutoff"),
    getContactInfo(),
  ]);
  const [h, m] = cutoff.split(":").map(Number);
  const cutoffLabel = new Date(2000, 0, 1, h, m).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
  const paidSlots = slots.filter((s) => s.extraFee > 0);
  const siteHost = SITE_URL.replace(/^https?:\/\//, "");

  return (
    <InfoPage
      eyebrow="HELP"
      title="Delivery information"
      intro="At Floral Art, we aim to deliver fresh flowers, beautiful bouquets, and floral arrangements safely and on time. We make every effort to ensure that your order reaches the intended recipient in excellent condition."
    >
      <InfoSection title="1. Delivery locations">
        <p>We currently provide delivery services in the following locations:</p>
        <div className="overflow-hidden rounded-card border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Location</th>
                <th className="px-4 py-2 font-medium">Same-day</th>
                <th className="px-4 py-2 text-right font-medium">Delivery charge</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-foreground">
              {zones.map((z) => (
                <tr key={z.id}>
                  <td className="px-4 py-2">{z.name}</td>
                  <td className="px-4 py-2">{z.sameDay ? "Available" : "Next day"}</td>
                  <td className="px-4 py-2 text-right">{feeLabel(z.fee)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Delivery availability depends on the delivery address and service coverage. Please confirm your delivery location during
          checkout — you can also enter your pincode on any product page to check.
        </p>
      </InfoSection>

      <InfoSection title="2. Delivery charges">
        <p>Applicable delivery charges are displayed during checkout before you confirm your order.</p>
        <ul>
          {zones.map((z) => (
            <li key={z.id}>
              {z.name}: {feeLabel(z.fee)}.
            </li>
          ))}
          {paidSlots.map((s) => (
            <li key={s.id}>
              {s.label}: additional {rupees(s.extraFee)} charge, where available.
            </li>
          ))}
        </ul>
        <p>Any applicable additional charges will be communicated before order confirmation.</p>
      </InfoSection>

      <InfoSection title="3. Same-day delivery">
        <p>We offer same-day delivery on eligible products and locations, subject to availability.</p>
        <p>
          Orders placed before <strong>{cutoffLabel}</strong> may qualify for same-day delivery. Orders placed after this time may be
          delivered on the next available delivery date.
        </p>
        <p>Please check product availability and delivery options during checkout.</p>
      </InfoSection>

      <InfoSection title="4. Delivery time slots">
        <p>
          Customers can select from the available delivery options during checkout. Delivery time slots are subject to location, product
          availability, and operational conditions.
        </p>
        {slots.length > 0 && (
          <ul>
            {slots.map((s) => (
              <li key={s.id}>
                {s.label}
                {s.extraFee ? ` (+${rupees(s.extraFee)})` : ""}
              </li>
            ))}
          </ul>
        )}
        <p>While we make every effort to meet the selected delivery time, exact delivery times cannot always be guaranteed.</p>
      </InfoSection>

      <InfoSection title="5. Order processing">
        <p>Orders are processed after successful payment and order confirmation.</p>
        <p>
          Customers are requested to provide a complete and accurate delivery address, recipient&apos;s name, and contact number to avoid
          delivery delays.
        </p>
      </InfoSection>

      <InfoSection title="6. Delivery delays">
        <p>
          Delivery may occasionally be delayed due to traffic, weather conditions, incorrect address details, recipient unavailability, or
          other circumstances beyond our control.
        </p>
        <p>
          In case of a significant delay, customers can <Link href="/contact">contact our support team</Link> for assistance.
        </p>
      </InfoSection>

      <InfoSection title="7. Failed delivery">
        <p>
          If delivery cannot be completed because the recipient is unavailable, the address is incorrect, or the recipient refuses to
          accept the order, our team will attempt to contact the customer or recipient.
        </p>
        <p>Any redelivery or additional charges, if applicable, will be communicated to the customer.</p>
      </InfoSection>

      <InfoSection title="8. Order tracking and support">
        <p>
          For order-related queries, delivery updates, or assistance, customers can contact our team. You can also{" "}
          <Link href="/track-order">track your order</Link> online.
        </p>
        <ul>
          <li>
            <strong className="text-foreground">Business name:</strong> Floral Art
          </li>
          <li>
            <strong className="text-foreground">Website:</strong> <a href={SITE_URL}>{siteHost}</a>
          </li>
          {contact.phone && (
            <li>
              <strong className="text-foreground">Phone:</strong> <a href={contact.phoneHref}>{contact.phone}</a>
            </li>
          )}
          {contact.whatsappHref && (
            <li>
              <strong className="text-foreground">WhatsApp:</strong>{" "}
              <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer">
                Chat with us
              </a>
            </li>
          )}
          {contact.email && (
            <li>
              <strong className="text-foreground">Email:</strong> <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
          )}
        </ul>
        <p>Please keep your order confirmation details available when contacting customer support.</p>
      </InfoSection>

      <InfoSection title="9. Contact us">
        <p>
          For delivery-related questions or assistance, please contact Floral Art through the contact details provided on our{" "}
          <Link href="/contact">contact page</Link>. See also our <Link href="/refund-policy">cancellation &amp; refund policy</Link>.
        </p>
        <p>We appreciate your trust in Floral Art and strive to make every flower delivery a pleasant experience.</p>
      </InfoSection>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/delivery-information", baseMetadata);
