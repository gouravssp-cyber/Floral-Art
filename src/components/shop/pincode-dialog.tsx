"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const STORAGE_KEY = "fa_pincode";

/**
 * TEMPORARY serviceability rule until DeliveryZone data comes from the database:
 * Delhi (110xxx) and Gurugram (122xxx).
 */
function isServiceable(pin: string) {
  return /^(110|122)\d{3}$/.test(pin);
}

export function PincodeDialog() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setSaved(localStorage.getItem(STORAGE_KEY));
    } catch {
      /* storage unavailable */
    }
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(value)) return setError("Enter a valid 6-digit pincode");
    if (!isServiceable(value)) return setError("Sorry, we don't deliver to this pincode yet");
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* ignore */
    }
    setSaved(value);
    setError(null);
    setOpen(false);
    toast.success(`Delivering to ${value}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-left text-xs leading-tight hover:bg-accent"
          />
        }
      >
        <MapPin className="size-4 text-primary" aria-hidden />
        <span>
          <span className="block text-muted-foreground">Where to deliver?</span>
          <span className="block font-medium text-primary">{saved ?? "Enter pincode"}</span>
        </span>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Where should we deliver?</DialogTitle>
          <DialogDescription>We&apos;ll show flowers and delivery slots available for your area.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="pincode">Pincode</Label>
            <Input
              id="pincode"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              placeholder="e.g. 110074"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
              aria-invalid={!!error}
              aria-describedby={error ? "pincode-error" : undefined}
            />
            {error && (
              <p id="pincode-error" className="text-sm text-destructive">{error}</p>
            )}
          </div>
          <Button type="submit" className="w-full">Check availability</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
