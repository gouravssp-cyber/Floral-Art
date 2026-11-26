"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MapPin, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatINR } from "@/lib/money";

type Result =
  | { serviceable: false }
  | { serviceable: true; zone: string; deliveryFee: number; sameDay: boolean };

const STORAGE_KEY = "fa_pincode";

/** Inline pincode check for the product page (shares the saved pincode with the header dialog). */
export function PincodeCheck() {
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function check(value: string) {
    if (!/^\d{6}$/.test(value)) {
      setError("Enter a valid 6-digit pincode");
      setResult(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/delivery/check?pincode=${value}`);
      const data = (await res.json()) as Result & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Could not check pincode");
      setResult(data);
      try {
        if (data.serviceable) localStorage.setItem(STORAGE_KEY, value);
      } catch {
        /* ignore */
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not check pincode");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setPin(saved);
        void check(saved);
      }
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <div className="rounded-card border border-border bg-card p-4">
      <p className="flex items-center gap-2 text-sm font-medium">
        <MapPin className="size-4 text-primary" aria-hidden /> Check delivery
      </p>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void check(pin);
        }}
      >
        <label htmlFor="pdp-pincode" className="sr-only">Delivery pincode</label>
        <Input
          id="pdp-pincode"
          inputMode="numeric"
          maxLength={6}
          placeholder="Enter pincode"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
          className="h-10"
          aria-invalid={!!error}
        />
        <Button type="submit" variant="outline" className="h-10" disabled={loading}>
          {loading ? "Checking…" : "Check"}
        </Button>
      </form>
      <div aria-live="polite" className="mt-2 text-sm">
        {error && <p className="text-destructive">{error}</p>}
        {result && !result.serviceable && (
          <p className="flex items-center gap-1.5 text-destructive">
            <XCircle className="size-4" aria-hidden /> Sorry, we don&apos;t deliver to this pincode yet.
          </p>
        )}
        {result?.serviceable && (
          <p className="flex items-start gap-1.5 text-success">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Delivers to {result.zone}
              {result.sameDay ? " — same-day available" : ""}. Delivery {result.deliveryFee ? formatINR(result.deliveryFee) : "free"}.
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
