import type { MetadataRoute } from "next";

import { SITE_URL as siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Private, transactional or internal pages.
        disallow: ["/admin", "/admin-login", "/delivery", "/account", "/cart", "/checkout", "/order/", "/login", "/api/", "/search", "/ui-kit", "/wishlist", "/forgot-password", "/reset-password"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
