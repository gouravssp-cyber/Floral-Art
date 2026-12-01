import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/layout/info-page";

const baseMetadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for using the Floral Art website and ordering flowers.",
  alternates: { canonical: "/terms" },
};

// DRAFT TERMS — review with Floral Art and a legal adviser before launch.
export default function TermsPage() {
  return (
    <InfoPage eyebrow="POLICIES" title="Terms & conditions" updated="November 2026">
      <InfoSection title="About these terms">
        <p>These terms apply when you use this website or place an order with Floral Art (&quot;we&quot;, &quot;us&quot;). By placing an order you agree to them.</p>
      </InfoSection>
      <InfoSection title="Orders and prices">
        <ul>
          <li>All prices are in Indian Rupees and include GST unless stated otherwise.</li>
          <li>An order is confirmed once payment is received. We&apos;ll email you a confirmation and a tax invoice.</li>
          <li>We may cancel and fully refund an order if a product becomes unavailable or a pricing error occurs.</li>
        </ul>
      </InfoSection>
      <InfoSection title="Products">
        <p>Flowers are natural products. Colours, sizes and wrapping may vary slightly from photos; we may substitute a flower of equal or higher value if one is unavailable.</p>
      </InfoSection>
      <InfoSection title="Delivery">
        <p>Delivery areas, slots and charges are described on our <Link href="/delivery-information">delivery information</Link> page. Please provide a correct address and phone number for the recipient.</p>
      </InfoSection>
      <InfoSection title="Cancellations and refunds">
        <p>See our <Link href="/refund-policy">cancellation &amp; refund policy</Link>.</p>
      </InfoSection>
      <InfoSection title="Wholesale customers">
        <p>Wholesale prices, minimum quantities and invoicing are agreed separately and confirmed with each order.</p>
      </InfoSection>
      <InfoSection title="Contact">
        <p>Questions about these terms? <Link href="/contact">Contact us</Link>.</p>
      </InfoSection>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/terms", baseMetadata);
