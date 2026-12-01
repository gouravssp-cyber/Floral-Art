import type { Invoice } from "@/lib/invoice";
import { amountInWords } from "@/lib/money";

/** Number only (no ₹), Indian grouping, 2 decimals — as on a printed tax invoice. */
const num = (paise: number) => (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const date = (d: Date) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit", timeZone: "Asia/Kolkata" }).replace(/ /g, "-");
const deliveryDay = (d: Date) => d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit", timeZone: "UTC" }).replace(/ /g, "-");

function Cell({ label, value }: { label: string; value?: string }) {
  return (
    <div className="border-b border-r border-ink/60 px-2 py-1 last:border-r-0">
      <p className="text-[11px] text-ink/80">{label}</p>
      <p className="min-h-4 font-semibold">{value}</p>
    </div>
  );
}

/** GST "Tax Invoice" in the shop's existing paper format. Prints on one A4 page. */
export function TaxInvoice({ inv }: { inv: Invoice }) {
  const s = inv.seller;
  return (
    <article className="mx-auto w-full max-w-[210mm] bg-white p-6 text-[13px] leading-snug text-ink print:p-0">
      <h1 className="mb-2 text-center font-sans text-lg font-bold">Tax Invoice</h1>

      <div className="border border-ink/60">
        {/* Seller + buyer | invoice details */}
        <div className="grid grid-cols-2">
          <div className="border-b border-r border-ink/60">
            <div className="border-b border-ink/60 px-2 py-1.5">
              <p className="font-bold uppercase">{s.name}</p>
              {s.address && <p className="whitespace-pre-line uppercase">{s.address}</p>}
              {s.pan && <p>PAN No : {s.pan}</p>}
              {s.gstin && <p>GSTIN/UIN : {s.gstin}</p>}
              {s.stateName && <p>State Name : {s.stateName}, Code : {s.stateCode}</p>}
              {s.email && <p>E-Mail : {s.email}</p>}
              {s.phone && <p>Phone : {s.phone}</p>}
            </div>
            <div className="px-2 py-1.5">
              <p className="text-[11px] text-ink/80">Buyer (Bill to)</p>
              <p className="font-bold">{inv.buyer.name}</p>
              <p>{inv.shipTo.address}</p>
              {inv.buyer.gstin && <p>GSTIN/UIN : {inv.buyer.gstin}</p>}
              <p>State Name : {inv.placeOfSupply.name}, Code : {inv.placeOfSupply.code}</p>
              <p>Place of Supply : {inv.placeOfSupply.name}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 content-start border-b border-ink/60">
            <Cell label="Invoice No." value={inv.invoiceNo} />
            <Cell label="Dated" value={date(inv.invoiceDate)} />
            <Cell label="Order No." value={inv.orderNo} />
            <Cell label="Mode/Terms of Payment" value={inv.paymentTerms} />
            <Cell label="Order Date" value={date(inv.orderDate)} />
            <Cell label="Delivery Date" value={`${deliveryDay(inv.deliveryDate)}${inv.slot ? ` · ${inv.slot}` : ""}`} />
            <Cell label="Deliver to" value={`${inv.shipTo.name} · ${inv.shipTo.phone}`} />
            <Cell label="Destination" value={inv.shipTo.city} />
          </div>
        </div>

        {/* Items */}
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-ink/60 text-left text-[12px]">
              <th className="w-8 border-r border-ink/60 px-1.5 py-1 font-semibold">Sl No.</th>
              <th className="border-r border-ink/60 px-1.5 py-1 font-semibold">Description of Goods</th>
              <th className="w-20 border-r border-ink/60 px-1.5 py-1 font-semibold">HSN/SAC</th>
              <th className="w-16 border-r border-ink/60 px-1.5 py-1 text-right font-semibold">Quantity</th>
              <th className="w-20 border-r border-ink/60 px-1.5 py-1 text-right font-semibold">Rate</th>
              <th className="w-12 border-r border-ink/60 px-1.5 py-1 font-semibold">per</th>
              <th className="w-28 px-1.5 py-1 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="align-top [&_td]:border-r [&_td]:border-ink/60 [&_td:last-child]:border-r-0 [&_td]:px-1.5 [&_td]:py-1">
            {inv.lines.map((l, i) => (
              <tr key={l.id}>
                <td>{i + 1}</td>
                <td className="font-semibold">{l.description}{l.ratePct > 0 && <span className="block text-[11px] font-normal">GST @ {l.ratePct}%</span>}</td>
                <td>{l.hsn}</td>
                <td className="text-right">{l.quantity}</td>
                <td className="text-right">{num(l.rate)}</td>
                <td>{l.per}</td>
                <td className="text-right font-semibold">{num(l.amount)}</td>
              </tr>
            ))}
            {inv.deliveryFee > 0 && (
              <tr>
                <td />
                <td className="text-right italic">Delivery charges</td>
                <td /><td /><td /><td />
                <td className="text-right">{num(inv.deliveryFee)}</td>
              </tr>
            )}
            {inv.taxRows.map((t) => (
              <tr key={`${t.label}-${t.ratePct}`}>
                <td />
                <td className="text-right font-semibold italic">{t.label}</td>
                <td /><td />
                <td className="text-right">{t.ratePct}</td>
                <td>%</td>
                <td className="text-right font-semibold">{num(t.amount)}</td>
              </tr>
            ))}
            {/* Empty space like the paper invoice, so the table fills the page. */}
            <tr className="h-24 print:h-64"><td /><td /><td /><td /><td /><td /><td /></tr>
            <tr className="border-t border-ink/60 font-semibold">
              <td />
              <td className="text-right">Total</td>
              <td />
              <td className="text-right">{inv.totalQty}</td>
              <td /><td />
              <td className="whitespace-nowrap text-right text-[15px] font-bold">₹ {num(inv.total)}</td>
            </tr>
          </tbody>
        </table>

        <div className="border-t border-ink/60 px-2 py-1.5">
          <div className="flex justify-between text-[11px] text-ink/80"><span>Amount Chargeable (in words)</span><span className="italic">E. &amp; O.E</span></div>
          <p className="font-bold">{amountInWords(inv.total)}</p>
          {inv.tax === 0 && <p className="mt-1 text-[11px]">No GST charged on these items.</p>}
        </div>

        <div className="grid grid-cols-2 border-t border-ink/60">
          <div className="border-r border-ink/60 px-2 py-1.5">
            <p className="text-[11px] text-ink/80 underline">Declaration</p>
            <p className="text-[12px]">We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.</p>
          </div>
          <div className="flex flex-col justify-between px-2 py-1.5 text-right">
            <p className="font-bold">for {s.name.toUpperCase()}</p>
            <p className="mt-10 text-[12px]">Authorised Signatory</p>
          </div>
        </div>
      </div>
      <p className="mt-1 text-center text-[12px]">This is a Computer Generated Invoice</p>
    </article>
  );
}
