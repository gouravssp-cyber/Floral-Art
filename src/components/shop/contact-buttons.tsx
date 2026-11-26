import { MessageCircle, Phone } from "lucide-react";
import type { ContactInfo } from "@/lib/settings";

/** Call + WhatsApp buttons from Admin → Settings. Renders nothing if no number is set. */
export function ContactButtons({ contact, message }: { contact: ContactInfo; message?: string }) {
  if (!contact.phoneHref && !contact.whatsappHref) return null;
  const wa = contact.whatsappHref ? `${contact.whatsappHref}${message ? `?text=${encodeURIComponent(message)}` : ""}` : "";
  return (
    <div className="flex flex-wrap gap-3">
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
          <MessageCircle className="size-4" aria-hidden /> WhatsApp us
        </a>
      )}
      {contact.phoneHref && (
        <a href={contact.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-3 text-sm font-medium text-foreground hover:border-primary">
          <Phone className="size-4" aria-hidden /> Call {contact.phone}
        </a>
      )}
    </div>
  );
}
