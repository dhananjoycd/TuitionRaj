"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, X } from "lucide-react";
import { publicSupportLinks } from "@/lib/public-links";

export function FloatingWhatsAppButton() {
  const [openNotice, setOpenNotice] = useState(false);

  if (publicSupportLinks.whatsappUrl) {
    return (
      <a
        href={publicSupportLinks.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp হেল্প ডেস্ক"
        className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/25 transition-transform hover:scale-105 hover:bg-emerald-800 sm:right-6 sm:bottom-6"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp হেল্প</span>
      </a>
    );
  }

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2 sm:right-6 sm:bottom-6">
      {openNotice && (
        <div
          role="dialog"
          aria-label="সাপোর্ট তথ্য"
          className="w-64 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-700 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <strong className="text-sm text-emerald-900">WhatsApp হেল্প</strong>
            <button
              type="button"
              onClick={() => setOpenNotice(false)}
              aria-label="বন্ধ করুন"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="leading-relaxed text-slate-600">
            সরাসরি টিউশন সহায়তার জন্য অনুরোধ ফর্ম পূরণ করুন—আমাদের প্রতিনিধি ফোনে যোগাযোগ করবেন।
          </p>
          <Link
            href="/tuition/request"
            onClick={() => setOpenNotice(false)}
            className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
          >
            টিউশন অনুরোধ পাঠান
          </Link>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpenNotice((prev) => !prev)}
        aria-expanded={openNotice}
        aria-label="WhatsApp হেল্প"
        className="inline-flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-emerald-700 text-white shadow-lg shadow-emerald-950/25 transition-transform hover:scale-105 hover:bg-emerald-800 sm:h-auto sm:w-auto sm:px-4 sm:py-3 cursor-pointer"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden text-sm font-bold sm:inline">WhatsApp হেল্প</span>
      </button>
    </div>
  );
}
