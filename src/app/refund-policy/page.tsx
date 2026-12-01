import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/layout/info-page";

const baseMetadata: Metadata = {
  title: "Return & Refund Policy",
  description: "How cancellations, replacements and refunds work for Floral Art flower orders.",
  alternates: { canonical: "/refund-policy" },
};

// DRAFT POLICY TEXT — review with Floral Art and a legal adviser before launch.
export default function RefundPolicyPage() {
  return (
    <InfoPage eyebrow="POLICIES" title="Return & refund policy" updated="November 2026" intro="Fresh flowers are perishable and prepared to order, so our policy is designed to be fair to you and practical for our florists.">
      <InfoSection title="Cancelling an order">
        <ul>
          <li>You can cancel free of charge up to 24 hours before the delivery date by contacting us.</li>
          <li>Same-day orders, and orders already being prepared, can&apos;t usually be cancelled because the flowers have been cut and arranged.</li>
          <li>Made-to-order items (such as large rose bouquets and event decor) may have different terms, which we&apos;ll confirm when you order.</li>
        </ul>
      </InfoSection>
      <InfoSection title="Returns">
        <p>Fresh flowers are perishable and made to order, so we can&apos;t accept returns of delivered flowers. If something isn&apos;t right, we&apos;ll make it right with a replacement or refund as described below.</p>
      </InfoSection>
      <InfoSection title="Problems with your order">
        <p>If your flowers arrive damaged, noticeably different from what you ordered, or late through our fault, contact us within 24 hours of delivery with a photo. We&apos;ll offer a replacement or a refund.</p>
      </InfoSection>
      <InfoSection title="How refunds are paid">
        <p>Approved refunds for online payments go back to your original payment method through Razorpay and usually reach your account within 5–7 working days, depending on your bank. For cash-on-delivery orders we refund by UPI or bank transfer.</p>
      </InfoSection>
      <InfoSection title="Contact">
        <p>For cancellations and refunds, please <Link href="/contact">contact us</Link> with your order number.</p>
      </InfoSection>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/refund-policy", baseMetadata);
