import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/layout/info-page";

const baseMetadata: Metadata = {
  title: "Privacy Policy",
  description: "How Floral Art collects, uses and protects your personal information.",
  alternates: { canonical: "/privacy" },
};

// DRAFT POLICY — review with Floral Art and a legal adviser (incl. India's DPDP Act) before launch.
export default function PrivacyPage() {
  return (
    <InfoPage eyebrow="POLICIES" title="Privacy policy" updated="November 2026">
      <InfoSection title="What we collect">
        <ul>
          <li>Your name, email address and phone number when you sign in or order.</li>
          <li>Recipient names, addresses and phone numbers, and gift messages, so we can deliver.</li>
          <li>Order and payment status. Card, UPI and bank details are handled by Razorpay — we never see or store them.</li>
        </ul>
      </InfoSection>
      <InfoSection title="How we use it">
        <ul>
          <li>To process, deliver and support your orders, and to send order and sign-in emails.</li>
          <li>To issue GST invoices and meet our legal and tax obligations.</li>
          <li>We don&apos;t sell your personal information.</li>
        </ul>
      </InfoSection>
      <InfoSection title="Who we share it with">
        <p>Only with the services needed to run your order: Razorpay (payments), our email provider, and our own delivery team.</p>
      </InfoSection>
      <InfoSection title="Your choices">
        <p>You can ask us to correct or delete your personal information, subject to records we must keep for tax purposes. <Link href="/contact">Contact us</Link> to make a request.</p>
      </InfoSection>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/privacy", baseMetadata);
