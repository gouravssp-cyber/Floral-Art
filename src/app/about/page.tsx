import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/layout/info-page";

const baseMetadata: Metadata = {
  title: "About Floral Art — Florists in Delhi & Gurugram",
  description: "Floral Art is a fresh-flower retail and wholesale business with shops in Chattarpur, New Delhi and Sector 42, Gurugram, creating bouquets, arrangements and event decor.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <InfoPage eyebrow="OUR STORY" title="About Floral Art" intro="Fresh flowers, made into something beautiful — for homes, celebrations and businesses across Delhi NCR.">
      <div className="grid grid-cols-2 gap-3">
        <span className="relative aspect-[3/4] overflow-hidden rounded-card"><Image src="/images/products/pastel-garden-vase.jpg" alt="Pastel vase arrangement made by Floral Art" fill sizes="(max-width: 768px) 50vw, 380px" className="object-cover" /></span>
        <span className="relative aspect-[3/4] overflow-hidden rounded-card"><Image src="/images/products/decor-entrance-garland.jpg" alt="Entrance garland decor by Floral Art" fill sizes="(max-width: 768px) 50vw, 380px" className="object-cover" /></span>
      </div>
      <InfoSection title="Who we are">
        <p>Floral Art — Flowers &amp; Decor — is a fresh-flower business serving both retail customers and the trade. From our shop in Chattarpur, New Delhi and our branch in Sector 42, Gurugram, we create hand-tied bouquets, vase and box arrangements, and floral decor for weddings, pujas and corporate events.</p>
      </InfoSection>
      <InfoSection title="What makes us different">
        <ul>
          <li><strong>Fresh, every morning.</strong> We buy flowers daily, so what reaches you has the longest possible vase life.</li>
          <li><strong>Made by our own florists.</strong> Every bouquet is arranged by hand in our studio — the photos on this website are our own work.</li>
          <li><strong>Our own delivery team.</strong> We deliver ourselves across Delhi, Gurugram and Noida, with same-day delivery on orders before 2 PM.</li>
          <li><strong>Retail and wholesale.</strong> Whether you need one bouquet or a thousand stems, we can help — see <Link href="/wholesale">wholesale flowers</Link>.</li>
        </ul>
      </InfoSection>
      <InfoSection title="Visit or contact us">
        <p>Find our addresses, phone and WhatsApp on the <Link href="/contact">contact page</Link>.</p>
      </InfoSection>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/about", baseMetadata);
