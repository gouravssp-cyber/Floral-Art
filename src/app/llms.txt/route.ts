import { db } from "@/lib/db";
import { OCCASIONS, SHOP_COLLECTIONS } from "@/lib/collections";
import { getContactInfo } from "@/lib/settings";
import { SITE_URL } from "@/lib/site";

// Built on request so new products and updated contact details appear without a redeploy.
export const dynamic = "force-dynamic";

/**
 * /llms.txt — a plain-text guide for AI assistants (ChatGPT, Claude, Perplexity…) describing
 * what Floral Art is and linking to the pages that answer common questions. See llmstxt.org.
 */
export async function GET() {
  const [contact, products] = await Promise.all([
    getContactInfo(),
    db.product.findMany({ where: { isActive: true }, select: { slug: true, name: true }, orderBy: { name: "asc" }, take: 60 }),
  ]);
  const link = (path: string, title: string, note?: string) => `- [${title}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;
  const collections = SHOP_COLLECTIONS.filter((c) => !["fresh-flowers", "plants"].includes(c.slug));

  const contactLines = [
    contact.phone && `- Phone / WhatsApp: ${contact.phone}`,
    contact.email && `- Email: ${contact.email}`,
    contact.address && `- Shop: ${contact.address}`,
    contact.branch && `- Branch: ${contact.branch}`,
  ].filter(Boolean);

  const body = [
    `# ${contact.name}`,
    "",
    "> Florist in Delhi NCR selling fresh flowers, bouquets, vase and box arrangements, lucky bamboo and event floral decor, for retail customers and wholesale buyers. Shops in Chattarpur, New Delhi and Sector 42, Gurugram, with same-day delivery across Delhi, Gurugram and Noida.",
    "",
    "Key facts:",
    "- Same-day delivery on orders placed before 2 PM (Delhi and Gurugram); choose a delivery date and time slot at checkout.",
    "- Payment online by UPI, card or netbanking (Razorpay), or cash on delivery on eligible orders.",
    "- Wholesale: fresh flowers by the stem or bunch with quantity price tiers for florists, hotels and event planners.",
    "- Decor: wedding mandaps, entrance garlands, stage and party floral decor.",
    "- Prices are in Indian rupees and include GST.",
    "",
    "## Shop",
    ...collections.map((c) => link(`/shop/${c.slug}`, c.title, c.description)),
    "",
    "## Occasions",
    ...OCCASIONS.map((o) => link(`/occasions/${o.slug}`, o.title, o.description)),
    "",
    "## Services",
    link("/wholesale", "Wholesale flowers", "bulk fresh flowers with quantity pricing"),
    link("/decor-events", "Wedding & event decor"),
    link("/custom-order", "Custom orders", "request a design for a budget or occasion"),
    link("/offers", "Offers & coupons"),
    "",
    "## Help",
    link("/about", "About Floral Art"),
    link("/contact", "Contact & shop locations"),
    link("/faq", "FAQ"),
    link("/delivery-information", "Delivery information", "areas, time slots and charges"),
    link("/refund-policy", "Refund & cancellation policy"),
    link("/track-order", "Track an order"),
    link("/terms", "Terms"),
    link("/privacy", "Privacy policy"),
    "",
    ...(contactLines.length ? ["## Contact", ...contactLines, ""] : []),
    "## Optional",
    ...products.map((p) => link(`/product/${p.slug}`, p.name)),
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
