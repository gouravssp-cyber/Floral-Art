import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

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
