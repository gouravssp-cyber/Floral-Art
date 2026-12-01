import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/invoice/print-button";
import { TaxInvoice } from "@/components/invoice/tax-invoice";
import { requireUser } from "@/lib/authz";
import { db } from "@/lib/db";
import { getInvoice } from "@/lib/invoice";
import { isStaff } from "@/lib/roles";

export const metadata: Metadata = { title: "Tax invoice", robots: { index: false, follow: false } };

type Props = { params: Promise<{ orderNo: string }> };

/** Printable GST tax invoice — for the customer who placed the order, or shop staff. */
export default async function InvoicePage({ params }: Props) {
  const { orderNo } = await params;
  const user = await requireUser();
  const owner = await db.order.findUnique({ where: { orderNo }, select: { userId: true } });
  // Others get a 404, not a hint that the order exists.
  if (!owner || (owner.userId !== user.id && !isStaff(user.role))) notFound();

  const inv = await getInvoice(orderNo);
  if (!inv) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-3xl text-primary">Invoice not ready yet</h1>
        <p className="mt-2 text-sm text-muted-foreground">The tax invoice is created as soon as the order is paid or placed with cash on delivery.</p>
        <Link href={`/order/${orderNo}`} className="mt-6 inline-block text-sm text-primary underline">Back to order</Link>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 print:p-0">
      <div className="mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={isStaff(user.role) ? "/admin/orders" : `/order/${orderNo}`} className="text-sm text-primary underline-offset-4 hover:underline">← Back</Link>
        <PrintButton />
      </div>
      <div className="overflow-x-auto rounded-card border border-border shadow-sm print:overflow-visible print:rounded-none print:border-0 print:shadow-none">
        <div className="min-w-[640px] print:min-w-0">
          <TaxInvoice inv={inv} />
        </div>
      </div>
    </div>
  );
}
