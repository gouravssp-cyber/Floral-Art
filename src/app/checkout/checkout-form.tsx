"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Lock, MapPin, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { SERVED_STATES, stateFromPincode } from "@/lib/india-states";
import { areaCentre, type GeoPoint } from "@/lib/maps";
import { formatINR } from "@/lib/money";
import type { AddressInput } from "@/lib/validators/checkout";
import { cn } from "@/lib/utils";

type Slot = { id: string; label: string; extraFee: number; available: boolean; reason?: string };
type QuoteLine = { variantId: string; productName: string; variantName: string; quantity: number; lineTotal: number };
type Quote = { lines: QuoteLine[]; subtotal: number; discount: number; deliveryFee: number; tax: number; cgst: number; sgst: number; igst: number; total: number };

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (event: string, cb: (e: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

const RZP_SRC = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = RZP_SRC;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/** Local calendar date → "YYYY-MM-DD" (customer's browser is assumed to be in IST). */
function toIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Leaflet needs the browser, so the map loads only on the client.
const DropPinMap = dynamic(() => import("@/components/map/drop-pin-map"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-lg bg-muted sm:h-72" aria-label="Loading map" />,
});

type Address = { name: string; phone: string; line1: string; line2: string; city: string; stateCode: string; pincode: string };

const toForm = (a: AddressInput): Address => ({ name: a.name, phone: a.phone, line1: a.line1, line2: a.line2 ?? "", city: a.city, stateCode: a.stateCode, pincode: a.pincode });
const pinOf = (a?: AddressInput): GeoPoint | null => (a && typeof a.lat === "number" && typeof a.lng === "number" ? { lat: a.lat, lng: a.lng } : null);

export function CheckoutForm({
  user,
  cod,
  saved,
}: {
  user: { name: string; email: string };
  cod: { enabled: boolean; maxOrder: number };
  /** Recent delivery addresses from this customer's past orders (newest first). */
  saved: AddressInput[];
}) {
  const router = useRouter();
  const { lines, ready, clear } = useCart();
  // Pre-filled with the last address used, so repeat customers don't type it again.
  const [addr, setAddr] = useState<Address>(saved[0] ? toForm(saved[0]) : { name: user.name, phone: "", line1: "", line2: "", city: "", stateCode: "07", pincode: "" });
  const [pin, setPin] = useState<GeoPoint | null>(pinOf(saved[0]));
  const [savedIdx, setSavedIdx] = useState<number | null>(saved.length ? 0 : null);
  const [showMap, setShowMap] = useState(false);
  function chooseSaved(i: number | null) {
    setSavedIdx(i);
    setErrors({});
    if (i === null) {
      setAddr({ name: user.name, phone: "", line1: "", line2: "", city: "", stateCode: "07", pincode: "" });
      setPin(null);
    } else {
      setAddr(toForm(saved[i]));
      setPin(pinOf(saved[i]));
    }
  }
  const [pinStatus, setPinStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [date, setDate] = useState<Date | undefined>();
  const [dateOpen, setDateOpen] = useState(false);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotId, setSlotId] = useState<string>("");
  const [giftMessage, setGiftMessage] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<string | undefined>();
  const [q, setQ] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Address | "date" | "slot", string>>>({});
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState<"ONLINE" | "COD">("ONLINE");
  const codAllowed = cod.enabled && (!q || q.total <= cod.maxOrder);
  useEffect(() => {
    if (method === "COD" && !codAllowed) setMethod("ONLINE");
  }, [method, codAllowed]);
  const submitted = useRef(false);

  const items = useMemo(() => lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })), [lines]);
  const pinValid = /^\d{6}$/.test(addr.pincode);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);
  const lastDay = useMemo(() => new Date(today.getTime() + 30 * 86_400_000), [today]);

  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let v = e.target.value;
    if (k === "phone" || k === "pincode") v = v.replace(/\D/g, "");
    setAddr((a) => ({ ...a, [k]: v }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  // Pincode → serviceability + state guess
  useEffect(() => {
    if (!pinValid) {
      setPinStatus(null);
      return;
    }
    const st = stateFromPincode(addr.pincode);
    if (st) setAddr((a) => ({ ...a, stateCode: st.code }));
    let cancelled = false;
    fetch(`/api/delivery/check?pincode=${addr.pincode}`)
      .then((r) => r.json())
      .then((d: { serviceable?: boolean; zone?: string }) => {
        if (cancelled) return;
        setPinStatus(d.serviceable ? { ok: true, message: `Delivering to ${d.zone}` } : { ok: false, message: "Sorry, we don't deliver to this pincode yet." });
      })
      .catch(() => !cancelled && setPinStatus(null));
    return () => {
      cancelled = true;
    };
  }, [addr.pincode, pinValid]);

  // Date + pincode → slots
  useEffect(() => {
    setSlotId("");
    if (!date || !pinValid || pinStatus?.ok === false) {
      setSlots(null);
      return;
    }
    let cancelled = false;
    setSlotsLoading(true);
    fetch(`/api/delivery/check?pincode=${addr.pincode}&date=${toIso(date)}`)
      .then((r) => r.json())
      .then((d: { slots?: Slot[] }) => !cancelled && setSlots(d.slots ?? []))
      .catch(() => !cancelled && setSlots([]))
      .finally(() => !cancelled && setSlotsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [date, addr.pincode, pinValid, pinStatus?.ok]);

  // Live server quote
  const refreshQuote = useCallback(async () => {
    if (items.length === 0) return;
    try {
      const res = await fetch("/api/checkout/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          pincode: pinValid && pinStatus?.ok ? addr.pincode : undefined,
          stateCode: addr.stateCode,
          slotId: slotId || undefined,
          couponCode: coupon,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setQuoteError(data.error ?? "Could not update total");
        if (data.code === "COUPON_INVALID") setCoupon(undefined);
        return;
      }
      setQ(data as Quote);
      setQuoteError(null);
    } catch {
      setQuoteError("Could not update total");
    }
  }, [items, pinValid, pinStatus?.ok, addr.pincode, addr.stateCode, slotId, coupon]);

  useEffect(() => {
    const t = setTimeout(() => void refreshQuote(), 250);
    return () => clearTimeout(t);
  }, [refreshQuote]);

  function validate() {
    const e: typeof errors = {};
    if (addr.name.trim().length < 2) e.name = "Enter the recipient's name";
    if (!/^[6-9]\d{9}$/.test(addr.phone)) e.phone = "Enter a valid 10-digit mobile number";
    if (addr.line1.trim().length < 3) e.line1 = "Enter the delivery address";
    if (addr.city.trim().length < 2) e.city = "Enter the city";
    if (!pinValid) e.pincode = "Enter a valid 6-digit pincode";
    else if (pinStatus?.ok === false) e.pincode = pinStatus.message;
    if (!date) e.date = "Choose a delivery date";
    if (!slotId) e.slot = "Choose a delivery slot";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function pay() {
    if (paying || !validate()) {
      if (!paying) toast.error("Please fix the highlighted fields");
      return;
    }
    setPaying(true);
    try {
      if (method === "ONLINE") {
        const ok = await loadRazorpay();
        if (!ok || !window.Razorpay) throw new Error("Could not load the payment window. Check your connection and try again.");
      }

      const state = SERVED_STATES.find((s) => s.code === addr.stateCode)!;
      const res = await fetch("/api/checkout/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          address: { ...addr, line2: addr.line2 || undefined, state: state.name, ...(pin ?? {}) },
          deliveryDate: toIso(date!),
          slotId,
          giftMessage: giftMessage || undefined,
          couponCode: coupon,
          paymentMethod: method,
        }),
      });
      const order = await res.json();
      if (!res.ok) throw new Error(order.error ?? "Could not place the order");

      if (order.paymentMethod === "COD") {
        submitted.current = true;
        clear();
        router.push(`/order/${order.orderNo}`);
        return;
      }

      const rzp = new window.Razorpay!({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.razorpayOrderId,
        name: "Floral Art",
        description: `Order ${order.orderNo}`,
        prefill: { name: addr.name, email: user.email, contact: addr.phone },
        notes: { orderNo: order.orderNo },
        theme: { color: "#6b7548" },
        modal: { ondismiss: () => setPaying(false) },
        handler: async (resp: RazorpayResponse) => {
          submitted.current = true;
          const v = await fetch("/api/checkout/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          clear();
          if (!v.ok) toast.message("Payment received — confirming your order…");
          router.push(`/order/${order.orderNo}`);
        },
      });
      rzp.on("payment.failed", (e) => toast.error(e.error?.description ?? "Payment failed. Please try again."));
      rzp.open();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
      setPaying(false);
    }
  }

  if (ready && lines.length === 0 && !submitted.current) {
    return (
      <div className="mt-6 rounded-card border border-dashed border-border bg-card p-10 text-center">
        <p className="text-muted-foreground">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block rounded-full bg-primary px-6 py-2.5 text-sm text-primary-foreground">Browse flowers</Link>
      </div>
    );
  }

  const field = (k: keyof Address, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-1.5">
      <Label htmlFor={`f-${k}`}>{label}</Label>
      <Input id={`f-${k}`} value={addr[k]} onChange={set(k)} aria-invalid={!!errors[k]} className="h-11" {...props} />
      {errors[k] && <p className="text-sm text-destructive">{errors[k]}</p>}
    </div>
  );

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="rounded-card border border-border bg-card p-5">
          <h2 className="font-sans text-lg font-semibold">1. Delivery address</h2>
          {saved.length > 0 && (
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-medium">Saved addresses</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {saved.map((a, i) => (
                  <label key={i} className={cn("flex cursor-pointer gap-3 rounded-lg border p-3 text-sm", savedIdx === i ? "border-primary bg-secondary/40" : "border-border hover:border-primary/60")}>
                    <input type="radio" name="saved-address" className="mt-1 size-4 accent-primary" checked={savedIdx === i} onChange={() => chooseSaved(i)} />
                    <span className="min-w-0">
                      <span className="block font-medium">{a.name} · {a.phone}</span>
                      <span className="block text-muted-foreground">{a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city} {a.pincode}</span>
                      {pinOf(a) && <span className="mt-1 inline-flex items-center gap-1 text-xs text-success"><MapPin className="size-3" aria-hidden /> Map pin saved</span>}
                    </span>
                  </label>
                ))}
                <label className={cn("flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm", savedIdx === null ? "border-primary bg-secondary/40" : "border-border hover:border-primary/60")}>
                  <input type="radio" name="saved-address" className="size-4 accent-primary" checked={savedIdx === null} onChange={() => chooseSaved(null)} />
                  <span className="inline-flex items-center gap-1.5 font-medium"><Plus className="size-4" aria-hidden /> New address</span>
                </label>
              </div>
              {savedIdx !== null && <p className="mt-2 text-xs text-muted-foreground">You can still edit the details below for this order.</p>}
            </fieldset>
          )}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {field("name", "Recipient name", { autoComplete: "name" })}
            {field("phone", "Recipient mobile", { inputMode: "numeric", maxLength: 10, autoComplete: "tel-national", placeholder: "10-digit number" })}
            <div className="sm:col-span-2">{field("line1", "House / flat, street", { autoComplete: "address-line1" })}</div>
            <div className="sm:col-span-2">{field("line2", "Landmark / area (optional)", { autoComplete: "address-line2" })}</div>
            <div className="space-y-1.5">
              {field("pincode", "Pincode", { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code" })}
              {pinStatus && !errors.pincode && (
                <p className={cn("text-sm", pinStatus.ok ? "text-success" : "text-destructive")}>{pinStatus.message}</p>
              )}
            </div>
            {field("city", "City", { autoComplete: "address-level2" })}
            <div className="space-y-1.5">
              <Label htmlFor="f-state">State</Label>
              <select
                id="f-state"
                value={addr.stateCode}
                onChange={set("stateCode")}
                className="h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm"
              >
                {SERVED_STATES.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
              </select>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium"><MapPin className="size-4 text-primary" aria-hidden /> Exact drop point on map <span className="font-normal text-muted-foreground">(optional)</span></p>
                <p className="text-xs text-muted-foreground">{pin ? "Pinned — our rider will navigate straight here." : "Helps our rider find the gate or building quickly."}</p>
              </div>
              <div className="flex gap-2">
                {pin && !showMap && <button type="button" onClick={() => setPin(null)} className="rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:text-destructive">Remove</button>}
                <button type="button" onClick={() => setShowMap((v) => !v)} aria-expanded={showMap} className="rounded-full border border-primary/60 px-4 py-1.5 text-sm font-medium text-primary hover:bg-primary hover:text-primary-foreground">
                  {showMap ? "Done" : pin ? "Change pin" : "Pin on map"}
                </button>
              </div>
            </div>
            {showMap && (
              <div className="mt-3">
                <DropPinMap value={pin} onChange={setPin} center={pin ?? areaCentre(addr.stateCode, addr.pincode)} />
              </div>
            )}
          </div>
        </section>

        <section className="rounded-card border border-border bg-card p-5">
          <h2 className="font-sans text-lg font-semibold">2. Delivery date &amp; time</h2>
          <div className="mt-4 max-w-sm space-y-4">
            <div>
              <Popover open={dateOpen} onOpenChange={setDateOpen}>
                <PopoverTrigger
                  render={<Button variant="outline" className={cn("h-11 w-full justify-start font-normal", !date && "text-muted-foreground")} />}
                  disabled={!pinValid || pinStatus?.ok === false}
                >
                  <CalendarDays className="mr-2 size-4" aria-hidden />
                  {date ? date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "Select delivery date"}
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => {
                      setDate(d);
                      setDateOpen(false);
                      setErrors((er) => ({ ...er, date: undefined }));
                    }}
                    disabled={[{ before: today }, { after: lastDay }]}
                  />
                </PopoverContent>
              </Popover>
              {!pinValid && <p className="mt-1.5 text-xs text-muted-foreground">Enter the pincode first to see available dates.</p>}
              {errors.date && <p className="mt-1.5 text-sm text-destructive">{errors.date}</p>}
            </div>

            {date && (
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Time slot</legend>
                {slotsLoading ? (
                  <p className="text-sm text-muted-foreground">Loading slots…</p>
                ) : slots && slots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No delivery on this date. Please choose another day.</p>
                ) : (
                  <div className="grid gap-2">
                    {slots?.map((s) => (
                      <label
                        key={s.id}
                        className={cn(
                          "flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-sm",
                          !s.available && "cursor-not-allowed opacity-50",
                          slotId === s.id ? "border-primary bg-accent" : "border-border",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="slot"
                            value={s.id}
                            disabled={!s.available}
                            checked={slotId === s.id}
                            onChange={() => {
                              setSlotId(s.id);
                              setErrors((er) => ({ ...er, slot: undefined }));
                            }}
                            className="accent-primary"
                          />
                          {s.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {!s.available ? s.reason : s.extraFee ? `+ ${formatINR(s.extraFee)}` : "Free"}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
                {!slotsLoading && slots && slots.length > 0 && slots.every((s) => !s.available) && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gold/50 bg-gold/15 px-3 py-2 text-sm">
                    <span>All slots for this day are closed.</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = new Date(date);
                        next.setDate(next.getDate() + 1);
                        setDate(next);
                      }}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Deliver next day instead →
                    </button>
                  </div>
                )}
                {errors.slot && <p className="mt-1.5 text-sm text-destructive">{errors.slot}</p>}
              </fieldset>
            )}
          </div>
        </section>

        <section className="rounded-card border border-border bg-card p-5">
          <h2 className="font-sans text-lg font-semibold">3. Gift message (optional)</h2>
          <Label htmlFor="gift" className="sr-only">Gift message</Label>
          <Textarea
            id="gift"
            value={giftMessage}
            onChange={(e) => setGiftMessage(e.target.value.slice(0, 300))}
            placeholder="Write a message for the card…"
            className="mt-3 min-h-24"
          />
          <p className="mt-1 text-right text-xs text-muted-foreground">{giftMessage.length}/300</p>
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-card border border-border bg-card p-5 lg:sticky lg:top-36">
        <h2 className="font-sans text-lg font-semibold">Order summary</h2>
        <ul className="space-y-2 text-sm">
          {(q?.lines ?? []).map((l) => (
            <li key={l.variantId} className="flex justify-between gap-3">
              <span className="min-w-0 text-muted-foreground">
                {l.productName} <span className="whitespace-nowrap">× {l.quantity}</span>
              </span>
              <span>{formatINR(l.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setCoupon(couponInput.trim().toUpperCase() || undefined);
          }}
        >
          <Label htmlFor="coupon" className="sr-only">Coupon code</Label>
          <Input id="coupon" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Coupon code" className="h-10" />
          <Button type="submit" variant="outline" className="h-10">Apply</Button>
        </form>

        {q && (
          <dl className="space-y-1.5 border-t border-border pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Items</dt><dd>{formatINR(q.subtotal)}</dd></div>
            {q.discount > 0 && <div className="flex justify-between text-success"><dt>Discount</dt><dd>− {formatINR(q.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery</dt><dd>{q.deliveryFee ? formatINR(q.deliveryFee) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatINR(q.total)}</dd></div>
            <div className="text-xs text-muted-foreground">
              Includes GST {formatINR(q.tax)}
              {q.tax > 0 && (q.igst ? ` (IGST ${formatINR(q.igst)})` : ` (CGST ${formatINR(q.cgst)} + SGST ${formatINR(q.sgst)})`)}
            </div>
          </dl>
        )}
        {quoteError && <p className="text-sm text-destructive">{quoteError}</p>}

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">Payment method</legend>
          {[
            { v: "ONLINE" as const, title: "Pay online", text: "UPI, cards, netbanking & wallets — secured by Razorpay" },
            ...(cod.enabled ? [{ v: "COD" as const, title: "Cash on delivery", text: codAllowed ? "Pay in cash when your flowers arrive" : `Available for orders up to ${formatINR(cod.maxOrder)}` }] : []),
          ].map((o) => {
            const disabled = o.v === "COD" && !codAllowed;
            return (
              <label key={o.v} className={cn("flex cursor-pointer gap-3 rounded-lg border px-3 py-2.5 text-sm", method === o.v ? "border-primary bg-accent" : "border-border", disabled && "cursor-not-allowed opacity-50")}>
                <input type="radio" name="paymentMethod" value={o.v} checked={method === o.v} disabled={disabled} onChange={() => setMethod(o.v)} className="mt-0.5 accent-primary" />
                <span><span className="block font-medium">{o.title}</span><span className="block text-xs text-muted-foreground">{o.text}</span></span>
              </label>
            );
          })}
        </fieldset>

        <Button type="button" onClick={pay} disabled={paying || !q} className="h-12 w-full rounded-full text-base">
          <Lock className="mr-2 size-4" aria-hidden />
          {method === "COD"
            ? paying ? "Placing order…" : q ? `Place order · ${formatINR(q.total)}` : "Place order"
            : paying ? "Opening payment…" : q ? `Pay ${formatINR(q.total)}` : "Pay"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          {method === "COD" ? "Please keep the exact amount ready. Our delivery team may call before arriving." : "Secure payment by Razorpay — UPI, cards, netbanking & wallets."}
        </p>
      </aside>
    </div>
  );
}
