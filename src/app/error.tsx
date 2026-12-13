"use client";

import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700">
          <WifiOff className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-slate-900">
          সংযোগ বা লোডিংয়ে সাময়িক সমস্যা হয়েছে
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          ইন্টারনেট সংযোগ ধীর হলে বা সার্ভার ব্যস্ত থাকলে এমন হতে পারে। অনুগ্রহ করে আবার চেষ্টা করুন।
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            আবার চেষ্টা করুন
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            হোমে ফিরুন
          </Link>
        </div>
      </section>
    </main>
  );
}
