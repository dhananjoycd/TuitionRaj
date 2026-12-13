"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCodeButton({
  code,
  label = "কোড কপি করুন",
  compact = false,
}: {
  code: string;
  label?: string;
  compact?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("টিউশন কোডটি কপি করুন:", code);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`${code} ${label}`}
      className={
        compact
          ? "inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-900 cursor-pointer"
          : "inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 shadow-2xs transition-colors hover:bg-emerald-50 cursor-pointer"
      }
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          <span>কপি হয়েছে</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
