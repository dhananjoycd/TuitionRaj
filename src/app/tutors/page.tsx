import type { Metadata } from "next";
import Link from "next/link";
import { GitCompareArrows, MapPin, Search } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TutorDirectoryGrid } from "@/app/tutors/tutor-directory-client";
import { isRajshahiArea, rajshahiAreaLabels, rajshahiPrimaryAreas } from "@/lib/areas";
import { getVerifiedPublicTutors } from "@/lib/tutors/public-tutors";

export const metadata: Metadata = {
  title: "ভেরিফাইড টিউটর তালিকা ও যোগ্যতা যাচাই",
  description: "রাজশাহীর ভেরিফাইড হোম টিউটরদের যোগ্যতা দেখুন এবং পাশাপাশি তুলনা করুন।",
};

export const dynamic = "force-dynamic";

export default async function PublicTutorsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; q?: string }>;
}) {
  const query = await searchParams;
  const activeArea = query.area && isRajshahiArea(query.area) ? query.area : undefined;
  const searchKeyword = query.q?.trim() || "";

  const tutors = await getVerifiedPublicTutors({
    area: activeArea,
    query: searchKeyword || undefined,
    limit: 24,
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              <Link href="/" className="hover:text-emerald-800">হোম</Link> / ভেরিফাইড টিউটর
            </p>
            <h1 className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl">
              ভেরিফাইড হোম টিউটর যাচাই ও তুলনা
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              শুধুমাত্র আইডি কার্ড ও লাইভ ক্যামেরা সেলফি যাচাইকৃত টিউটরদের যোগ্যতা দেখে পাশাপাশি তুলনা করুন।
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/tutors/compare"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 sm:text-sm"
            >
              <GitCompareArrows className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              তুলনা পাতা
            </Link>
            <Link
              href="/tuition/request"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-900 sm:text-sm"
            >
              টিউটর খুঁজতে অনুরোধ পাঠান
            </Link>
          </div>
        </div>

        <form method="GET" action="/tutors" className="mt-6 flex flex-col gap-3 sm:flex-row">
          {activeArea && <input type="hidden" name="area" value={activeArea} />}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              name="q"
              defaultValue={searchKeyword}
              placeholder="নাম, বিশ্ববিদ্যালয় (RU/RUET/RMC) বা বিভাগ লিখে খুঁজুন…"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-base focus:border-emerald-700 focus:outline-none sm:text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900 cursor-pointer"
          >
            খুঁজুন
          </button>
        </form>

        <div className="mt-4 flex flex-wrap gap-2" aria-label="এলাকা ফিল্টার">
          <Link
            href={searchKeyword ? `/tutors?q=${encodeURIComponent(searchKeyword)}` : "/tutors"}
            className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
              !activeArea
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-emerald-700"
            }`}
          >
            সব এলাকা
          </Link>
          {rajshahiPrimaryAreas.map((area) => {
            const selected = activeArea === area;
            const href = searchKeyword
              ? `/tutors?area=${encodeURIComponent(area)}&q=${encodeURIComponent(searchKeyword)}`
              : `/tutors?area=${encodeURIComponent(area)}`;
            return (
              <Link
                key={area}
                href={href}
                className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  selected
                    ? "border-emerald-800 bg-emerald-800 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-700"
                }`}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {rajshahiAreaLabels[area]}
              </Link>
            );
          })}
        </div>

        {tutors.length === 0 ? (
          <section className="mx-auto mt-10 max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <h2 className="text-lg font-bold text-slate-900">এই ফিল্টারে কোনো ভেরিফাইড টিউটর পাওয়া যায়নি</h2>
            <p className="mt-2 text-sm text-slate-600">
              টিউটররা আইডি ও লাইভ সেলফি ভেরিফিকেশন অনুমোদনের পর পোর্টফোলিও চালু করলে এখানে দেখা যাবে।
            </p>
            {(activeArea || searchKeyword) && (
              <Link
                href="/tutors"
                className="mt-4 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
              >
                সব ফিল্টার রিসেট করুন
              </Link>
            )}
          </section>
        ) : (
          <TutorDirectoryGrid tutors={tutors} />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
