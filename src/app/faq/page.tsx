import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/layout/info-page";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FAQS, faqJsonLd } from "@/lib/faqs";

const baseMetadata: Metadata = {
  title: "FAQ — Flower Delivery, Payment & Orders",
  description: "Answers to common questions about Floral Art flower delivery, same-day orders, payment, cash on delivery, tracking, wholesale and decor.",
  alternates: { canonical: "/faq" },
};

const TOPICS = ["Ordering", "Delivery", "Payment", "Flowers", "Wholesale & events"] as const;

export default function FaqPage() {
  return (
    <InfoPage eyebrow="HELP" title="Frequently asked questions" intro="Quick answers about ordering, delivery and payment. Can't find yours? Message us on WhatsApp.">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)).replace(/</g, "\\u003c") }} />
      {TOPICS.map((t) => (
        <section key={t} className="space-y-2">
          <h2 className="font-sans text-xl font-semibold">{t}</h2>
          <Accordion className="rounded-card border border-border bg-card px-4">
            {FAQS.filter((f) => f.topic === t).map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
      <p className="text-sm text-muted-foreground">Still have a question? <Link href="/contact" className="text-primary underline">Contact us</Link>.</p>
    </InfoPage>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/faq", baseMetadata);
