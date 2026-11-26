import crypto from "node:crypto";
import { expireStaleOrders } from "@/lib/orders";

/**
 * Hostinger cron (every 5 min):
 *   curl -s -H "Authorization: Bearer $CRON_SECRET" https://yourdomain/api/cron/expire-orders
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const ok = secret.length > 0 && given.length === secret.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return new Response("Unauthorized", { status: 401 });

  const expired = await expireStaleOrders();
  return Response.json({ expired });
}
