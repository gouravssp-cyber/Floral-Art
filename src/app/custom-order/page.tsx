import { withRouteSeo } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import { ContactButtons } from "@/components/shop/contact-buttons";
import { getContactInfo } from "@/lib/settings";
import { CustomOrderForm } from "./custom-order-form";

const baseMetadata: Metadata = {
  title: "Custom Flower Arrangements & Bespoke Orders",
  description: "Request a custom bouquet, arrangement or event decor from Floral Art. Tell us your occasion, colours and budget — our florists will design it for you.",
  alternates: { canonical: "/custom-order" },
};

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ type?: string }> };

export default async function CustomOrderPage({ searchParams }: Props) {
  const [{ type }, contact] = await Promise.all([searchParams, getContactInfo()]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div>
          <p className="text-xs tracking-[0.3em] text-muted-foreground">BESPOKE</p>
          <h1 className="mt-1 text-4xl text-primary md:text-5xl">Custom order</h1>
          <p className="mt-3 max-w-xl text-muted-foreground">
            Have something special in mind? Tell us the occasion, colours and budget — our florists will design a bouquet, arrangement or decor just for you and get back with ideas and a price.
          </p>
          <div className="mt-6"><CustomOrderForm defaultKind={type} /></div>
        </div>
        <aside className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {["/images/products/hundred-pink-roses-bouquet.jpg", "/images/products/decor-rose-heart.jpg", "/images/products/crimson-pampas-arrangement.jpg", "/images/products/decor-table-runner.jpg"].map((src) => (
              <span key={src} className="relative aspect-square overflow-hidden rounded-card"><Image src={src} alt="" fill sizes="190px" className="object-cover" /></span>
            ))}
          </div>
          <div className="rounded-card border border-border bg-surface p-5">
            <h2 className="font-sans font-semibold">Prefer to talk?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Share reference photos on WhatsApp and we&apos;ll suggest options right away.</p>
            <div className="mt-4"><ContactButtons contact={contact} message="Hi Floral Art, I'd like a custom arrangement." /></div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export const generateMetadata = (): Promise<Metadata> => withRouteSeo("/custom-order", baseMetadata);
