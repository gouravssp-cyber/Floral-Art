import { MessageCircle } from "lucide-react";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

type Props = { whatsappHref: string; productName: string; variantName?: string; price: number; url: string; className?: string };

/** Opens WhatsApp with a pre-filled order message for this product. */
export function WhatsAppOrderButton({ whatsappHref, productName, variantName, price, url, className }: Props) {
  if (!whatsappHref) return null;
  const text = `Hi Floral Art, I'd like to order:\n• ${productName}${variantName && variantName !== "Standard" ? ` (${variantName})` : ""} — ${formatINR(price)}\n${url}\n\nDelivery date:\nPincode:`;
  return (
    <a
      href={`${whatsappHref}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-whatsapp/60 bg-whatsapp/10 text-sm font-medium text-ink hover:bg-whatsapp/20", className)}
    >
      <MessageCircle className="size-4 text-whatsapp" aria-hidden /> Order on WhatsApp
    </a>
  );
}
