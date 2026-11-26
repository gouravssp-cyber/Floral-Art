import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a verification build use its own folder (NEXT_DIST_DIR=.next-build) so it never
  // overwrites the .next folder a running `npm run dev` is using.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    // AVIF is ~30–50% smaller than WebP for photos; browsers without it get WebP.
    formats: ["image/avif", "image/webp"],
    // Optimised images are cached for 30 days (they change only when a file is replaced).
    minimumCacheTTL: 2592000,
  },
  async redirects() {
    return [
      // Common names for existing pages.
      { source: "/shipping-policy", destination: "/delivery-information", permanent: true },
      { source: "/return-policy", destination: "/refund-policy", permanent: true },
      { source: "/my-orders", destination: "/account/orders", permanent: true },
    ];
  },
  experimental: {
    // Admin product photo uploads go through server actions (up to 5 MB each).
    serverActions: { bodySizeLimit: "12mb" },
    // Hostinger's build environment can't spawn many worker processes (build failed with
    // "spawn node EAGAIN" during static page generation), so build with a single worker.
    cpus: 1,
  },
};

export default nextConfig;
