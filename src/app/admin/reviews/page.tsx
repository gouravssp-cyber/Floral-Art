import Link from "next/link";
import type { ReviewStatus } from "@prisma/client";
import { Stars } from "@/components/shop/stars";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { ModerateButtons } from "./moderate-buttons";

export const metadata = { title: "Reviews" };

const TABS: { label: string; status: ReviewStatus }[] = [
  { label: "Waiting for approval", status: "PENDING" },
  { label: "Published", status: "APPROVED" },
  { label: "Hidden", status: "REJECTED" },
];

type Props = { searchParams: Promise<{ status?: string }> };

export default async function AdminReviews({ searchParams }: Props) {
  await requireRole("STAFF");
  const { status } = await searchParams;
  const tab = TABS.find((t) => t.status === status) ?? TABS[0];
  const reviews = await db.review.findMany({
    where: { status: tab.status },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { product: { select: { name: true, slug: true } }, user: { select: { email: true } } },
  });

  return (
    <div className="space-y-4">
      <h1 className="font-sans text-2xl font-semibold">Customer reviews</h1>
      <p className="text-sm text-muted-foreground">Only customers whose order was delivered can write a review. Nothing is shown on the website until you approve it.</p>
      <nav className="flex gap-1 overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <Link key={t.status} href={`/admin/reviews?status=${t.status}`} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-sm", t === tab ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>{t.label}</Link>
        ))}
      </nav>
      {reviews.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">Nothing here.</p>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="space-y-2 rounded-card border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2"><Stars value={r.rating} /><Link href={`/product/${r.product.slug}`} target="_blank" className="text-sm font-medium text-primary hover:underline">{r.product.name}</Link></div>
                <span className="text-xs text-muted-foreground">{r.name} · {r.user.email} · {r.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
              </div>
              {r.title && <p className="font-medium">{r.title}</p>}
              <p className="text-sm text-muted-foreground">{r.body}</p>
              <ModerateButtons id={r.id} status={r.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
