import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/layout/info-page";
import { TrackForm } from "./track-form";

const baseMetadata: Metadata = {
  title: "Track Your Order",
  description: "Track your Floral Art flower delivery with your order number and the recipient's mobile number.",
  alternates: { canonical: "/track-order" },
};

export default function TrackOrderPage() {
  return (
    <InfoPage eyebrow="HELP" title="Track your order" intro="Enter the order number from your confirmation email and the recipient's mobile number.">
      <TrackForm />
      <p className="text-sm text-muted-foreground">
        Signed in? See all your orders in <Link href="/account/orders" className="text-primary underline">My orders</Link>.
      </p>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/track-order", baseMetadata);
