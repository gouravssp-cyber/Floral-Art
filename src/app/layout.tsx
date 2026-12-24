import type { Metadata } from "next";
// Self-hosted fonts (no Google download at build/dev time — that failed and silently fell back to Times/Inter).
import "@fontsource-variable/inter";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { StoreChrome } from "@/components/layout/store-chrome";
import { FestiveEffects } from "@/components/festive/festive-effects";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/components/cart/cart-provider";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import "./globals.css";

import { SITE_URL as siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Google Search Console site ownership (public token, not a secret).
  verification: { google: "5co_OzZYvLRmNFQbJZOnitEXaWgHQ0-VekDmG-E7y1E" },
  title: {
    default: "Floral Art | Fresh Flowers & Decor in Delhi NCR",
    template: "%s | Floral Art",
  },
  description:
    "Fresh flowers, bouquets and floral decor delivered across Delhi NCR. Retail and wholesale.",
  openGraph: { siteName: "Floral Art", type: "website", locale: "en_IN" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: the Christmas intro's pre-paint script may add a class to <html>.
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager (owner's container). async, so it doesn't block the page. */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-5V2FM57F" />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());",
          }}
        />
      </head>
      <body className="min-h-screen antialiased flex flex-col">
        <CartProvider>
          <WishlistProvider>
            <StoreChrome header={<SiteHeader />} footer={<SiteFooter />} festive={<FestiveEffects />}>
              {children}
            </StoreChrome>
          </WishlistProvider>
        </CartProvider>
        <Toaster position="top-center" theme="light" richColors />
      </body>
    </html>
  );
}
