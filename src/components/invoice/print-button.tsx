"use client";

import { Printer } from "lucide-react";

/** Opens the browser print dialog — choose "Save as PDF" to download the invoice. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <Printer className="size-4" aria-hidden /> Print / Save as PDF
    </button>
  );
}
