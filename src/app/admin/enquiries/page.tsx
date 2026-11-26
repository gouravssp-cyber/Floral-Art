import Link from "next/link";
import type { EnquiryStatus } from "@prisma/client";
import { requireRole } from "@/lib/authz";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";
import { EnquiryStatusForm } from "./status-form";

export const metadata = { title: "Enquiries" };

const TABS: { label: string; status?: EnquiryStatus }[] = [
  { label: "New", status: "NEW" },
  { label: "Contacted", status: "CONTACTED" },
  { label: "Quoted", status: "QUOTED" },
  { label: "Closed", status: "CLOSED" },
  { label: "All" },
];

type Props = { searchParams: Promise<{ status?: string }> };

export default async function EnquiriesPage({ searchParams }: Props) {
  await requireRole("STAFF");
  const { status } = await searchParams;
  const tab = TABS.find((t) => (t.status ?? "ALL") === (status ?? "NEW")) ?? TABS[0];
  const rows = await db.customOrderRequest.findMany({
    where: tab.status ? { status: tab.status } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <h1 className="font-sans text-2xl font-semibold">Custom order enquiries</h1>
      <nav className="flex gap-1 overflow-x-auto no-scrollbar">
        {TABS.map((t) => (
          <Link key={t.label} href={`/admin/enquiries?status=${t.status ?? "ALL"}`} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-sm", t === tab ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>
            {t.label}
          </Link>
        ))}
      </nav>
      {rows.length === 0 ? (
        <p className="rounded-card border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">No enquiries here.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="space-y-3 rounded-card border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{r.kind} — {r.name}</p>
                  <p className="text-sm">
                    <a href={`tel:+91${r.phone}`} className="text-primary hover:underline">{r.phone}</a>
                    {r.email && <> · <a href={`mailto:${r.email}`} className="text-primary hover:underline">{r.email}</a></>}
                    {" · "}<a href={`https://wa.me/91${r.phone}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">WhatsApp</a>
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">{r.createdAt.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {[r.occasion && `Occasion: ${r.occasion}`, r.budget && `Budget: ${r.budget}`, r.neededOn && `Needed: ${r.neededOn.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" })}`, r.pincode && `Pincode: ${r.pincode}`].filter(Boolean).join(" · ")}
              </p>
              <p className="whitespace-pre-wrap rounded-lg bg-muted p-3 text-sm">{r.details}</p>
              <EnquiryStatusForm id={r.id} status={r.status} notes={r.adminNotes ?? ""} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
