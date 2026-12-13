import Link from "next/link";
import { SearchX } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 text-center sm:py-24">
        <span className="grid h-16 w-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">
          <SearchX className="h-8 w-8" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-emerald-950 sm:text-3xl">
          পাতাটি পাওয়া যায়নি (৪০৪)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          আপনি যে টিউশন বা টিউটর পোর্টফোলিও খুঁজছেন, সেটি হয়তো এখনো ভেরিফাইড হয়নি অথবা সরিয়ে নেওয়া হয়েছে।
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
          >
            হোমে ফিরুন
          </Link>
          <Link
            href="/opportunities"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            লাইভ টিউশন দেখুন
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
