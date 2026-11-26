"use client";

import { useMemo, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { formatINR } from "@/lib/money";
import { cn } from "@/lib/utils";

export type DeliverySlotOption = {
  id: string;
  label: string; // "10 AM – 1 PM"
  cutoffTime: string; // "HH:mm" — same-day orders must be placed before this
  extraFee: number; // paise
};

export type DeliveryChoice = { date: Date; slotId: string };

type Props = {
  slots: DeliverySlotOption[];
  /** Dates we don't deliver on (from BlackoutDate). */
  blackoutDates?: Date[];
  /** How many days ahead customers can book. */
  maxDaysAhead?: number;
  value?: DeliveryChoice | null;
  onChange?: (v: DeliveryChoice | null) => void;
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();

function pastCutoff(cutoff: string, now: Date) {
  const [h, m] = cutoff.split(":").map(Number);
  return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
}

/** Server re-validates date/slot/capacity at checkout; this only guides the customer. */
export function DeliveryDatePicker({ slots, blackoutDates = [], maxDaysAhead = 30, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(value?.date);
  const [slotId, setSlotId] = useState<string | undefined>(value?.slotId);
  const now = useMemo(() => new Date(), []);
  const today = startOfDay(now);
  const lastDay = new Date(today.getTime() + maxDaysAhead * 86_400_000);

  const availableSlots = date && sameDay(date, now) ? slots.filter((s) => !pastCutoff(s.cutoffTime, now)) : slots;
  const todayClosed = slots.every((s) => pastCutoff(s.cutoffTime, now));

  function pickDate(d: Date | undefined) {
    setDate(d);
    setSlotId(undefined);
    setOpen(false);
    onChange?.(null);
  }

  function pickSlot(id: string) {
    setSlotId(id);
    if (date) onChange?.({ date, slotId: id });
  }

  return (
    <div className="space-y-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" className={cn("w-full justify-start font-normal", !date && "text-muted-foreground")} />
          }
        >
          <CalendarDays className="mr-2 size-4" aria-hidden />
          {date
            ? date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })
            : "Select delivery date"}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={pickDate}
            disabled={[
              { before: todayClosed ? new Date(today.getTime() + 86_400_000) : today },
              { after: lastDay },
              ...blackoutDates,
            ]}
          />
        </PopoverContent>
      </Popover>

      {date && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Choose a time slot</legend>
          {availableSlots.length === 0 ? (
            <p className="text-sm text-muted-foreground">No slots left for this date. Please pick another day.</p>
          ) : (
            <RadioGroup value={slotId ?? ""} onValueChange={(v) => pickSlot(String(v))} className="grid gap-2">
              {availableSlots.map((s) => (
                <Label
                  key={s.id}
                  htmlFor={`slot-${s.id}`}
                  className="flex cursor-pointer items-center justify-between rounded-lg border border-border px-3 py-2.5 font-normal has-[[data-checked]]:border-primary has-[[data-checked]]:bg-accent"
                >
                  <span className="flex items-center gap-2">
                    <RadioGroupItem id={`slot-${s.id}`} value={s.id} />
                    {s.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {s.extraFee ? `+ ${formatINR(s.extraFee)}` : "Free"}
                  </span>
                </Label>
              ))}
            </RadioGroup>
          )}
        </fieldset>
      )}
    </div>
  );
}
