"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          /* clipboard blocked — code is visible anyway */
        }
      }}
      className="inline-flex items-center gap-2 rounded-full border-2 border-dashed border-primary/60 bg-white px-4 py-2 font-mono text-sm font-semibold tracking-widest text-primary hover:bg-accent"
      aria-label={`Copy code ${code}`}
    >
      {code} {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
    </button>
  );
}
