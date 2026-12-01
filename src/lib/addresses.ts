import "server-only";
import { db } from "@/lib/db";
import type { AddressInput } from "@/lib/validators/checkout";

/**
 * A customer's recent delivery addresses (newest first, duplicates removed), taken from their
 * own past orders — so checkout can pre-fill them. Includes the map pin when one was set.
 */
export async function getSavedAddresses(userId: string, limit = 4): Promise<AddressInput[]> {
  const orders = await db.order.findMany({
    where: { userId, status: { notIn: ["FAILED", "EXPIRED"] } },
    orderBy: { createdAt: "desc" },
    take: 25,
    select: { shippingAddress: true },
  });
  const seen = new Set<string>();
  const out: AddressInput[] = [];
  for (const o of orders) {
    const a = o.shippingAddress as unknown as AddressInput | null;
    if (!a?.line1 || !a.pincode) continue;
    const key = `${a.name}|${a.phone}|${a.line1}|${a.line2 ?? ""}|${a.pincode}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
    if (out.length >= limit) break;
  }
  return out;
}
