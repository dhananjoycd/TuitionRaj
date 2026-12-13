"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyPortfolioButton({ portfolioUrl }: { portfolioUrl: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback prompt if clipboard API is unavailable.
      window.prompt("পোর্টফোলিও লিংকটি কপি করুন:", portfolioUrl);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-bold text-emerald-900 shadow-2xs transition-colors hover:bg-emerald-50 cursor-pointer"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          লিংক কপি হয়েছে!
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          পোর্টফোলিও লিংক কপি করুন
        </>
      )}
    </button>
  );
}
