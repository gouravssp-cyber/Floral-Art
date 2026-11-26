/** Customer FAQs — shown on the homepage (first 6) and /faq (all). Also published as FAQPage structured data. */
export type Faq = { q: string; a: string; topic: "Ordering" | "Delivery" | "Payment" | "Flowers" | "Wholesale & events" };

export const FAQS: Faq[] = [
  { topic: "Delivery", q: "Do you offer same-day flower delivery?", a: "Yes. Orders placed before 2 PM can be delivered the same day in Delhi and Gurugram, subject to slot availability. Choose your date and time slot at checkout." },
  { topic: "Delivery", q: "Which areas do you deliver to?", a: "We deliver across Delhi, Gurugram and Noida with our own delivery team. Enter your pincode on any product page to check delivery and charges." },
  { topic: "Ordering", q: "Can I add a message card?", a: "Yes — add a gift message at checkout and we'll include a card with your flowers." },
  { topic: "Wholesale & events", q: "Do you sell flowers wholesale?", a: "Yes. We supply florists, decorators, hotels and offices with fresh stems at wholesale rates, with GST invoices. Visit our wholesale page or message us for today's rates." },
  { topic: "Wholesale & events", q: "Do you do wedding and event decor?", a: "We design and install fresh-flower decor for weddings, pujas, home functions and corporate events — entrances, mandaps, stages and table arrangements." },
  { topic: "Flowers", q: "Will my flowers look exactly like the photo?", a: "All photos are of our own work. Flowers are natural and seasonal, so shades and sizes may vary slightly, but the style and value will always match what you ordered." },
  { topic: "Payment", q: "How can I pay?", a: "Pay online with UPI, debit/credit cards, netbanking or wallets through Razorpay, or choose cash on delivery for eligible orders." },
  { topic: "Payment", q: "Is cash on delivery available?", a: "Yes, for retail orders up to the limit shown at checkout. Please keep the exact amount ready. Wholesale orders are paid online." },
  { topic: "Ordering", q: "How do I track my order?", a: "Use Track order with your order number and the recipient's mobile number, or sign in and open My orders. We also email you when your flowers are out for delivery and when they're delivered." },
  { topic: "Ordering", q: "Can I order on WhatsApp?", a: "Yes — tap “Order on WhatsApp” on any product, or the green WhatsApp button, and our florists will help you place the order." },
  { topic: "Ordering", q: "Can you make a custom arrangement?", a: "Absolutely. Use the Custom order form to tell us the occasion, colours, budget and date, and we'll get back to you with ideas and a price." },
  { topic: "Delivery", q: "What if the recipient isn't home?", a: "Our delivery team will call the recipient. If they can't be reached we may leave the flowers with a neighbour or security desk, or arrange another time." },
  { topic: "Flowers", q: "How do I make my flowers last longer?", a: "Trim the stems at an angle, use clean cool water, change it every two days and keep the flowers away from direct sun, heat and fruit." },
  { topic: "Payment", q: "Can I cancel or get a refund?", a: "You can cancel up to 24 hours before delivery. If something is wrong with your order, contact us within 24 hours of delivery with a photo and we'll replace it or refund you. See our return & refund policy for details." },
];

export function faqJsonLd(list: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
