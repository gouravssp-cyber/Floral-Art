import "server-only";
import { db } from "@/lib/db";

/** A customer may review a product only if they've received (DELIVERED) an order containing it. */
export async function deliveredOrderFor(userId: string, productId: string) {
  return db.order.findFirst({
    where: { userId, status: "DELIVERED", items: { some: { variant: { productId } } } },
    select: { id: true },
    orderBy: { deliveredAt: "desc" },
  });
}

export async function getProductReviews(productId: string) {
  const [reviews, agg] = await Promise.all([
    db.review.findMany({ where: { productId, status: "APPROVED" }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.review.aggregate({ where: { productId, status: "APPROVED" }, _avg: { rating: true }, _count: { _all: true } }),
  ]);
  return { reviews, average: agg._avg.rating ?? 0, count: agg._count._all };
}

/** "Priya Sharma" → "Priya S." */
export function displayName(name: string | null | undefined, email: string | null | undefined) {
  const n = (name ?? "").trim();
  if (n) {
    const [first, ...rest] = n.split(/\s+/);
    return rest.length ? `${first} ${rest[rest.length - 1][0].toUpperCase()}.` : first;
  }
  return (email ?? "Customer").split("@")[0].slice(0, 12);
}
