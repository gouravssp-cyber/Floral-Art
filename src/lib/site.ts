/** Public site origin without a trailing slash (so `${SITE_URL}/path` never doubles the slash). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
