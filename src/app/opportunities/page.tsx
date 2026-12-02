import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, SearchX } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TuitionOpportunityCard } from "@/components/tuition-opportunity-card";
import { getAreaLabel, isRajshahiArea, rajshahiAreaLabels, rajshahiPrimaryAreas } from "@/lib/areas";
import { getPublishedTuitions } from "@/lib/tuitions/public-tuitions";

export const metadata: Metadata = {
  title: "লাইভ টিউশন তালিকা",
  description: "রাজশাহীর এলাকাভিত্তিক প্রকাশিত টিউশনের সুযোগ দেখুন।",
};

export const dynamic = "force-dynamic";

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>;
}) {
  const query = await searchParams;
  const activeArea = query.area && isRajshahiArea(query.area) ? query.area : undefined;
  const { items: tuitions } = await getPublishedTuitions({ limit: 24, area: activeArea });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              <Link href="/" className="hover:text-emerald-800">
                হোম
              </Link>{" "}
              / টিউশন তালিকা
            </p>
            <h1 className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl">
              {activeArea
                ? `${getAreaLabel(activeArea)} এলাকার টিউশনসমূহ`
                : "রাজশাহীর প্রকাশিত টিউশনসমূহ"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              শুধুমাত্র অনুমোদিত টিউশন এখানে দেখানো হয়েছে। অভিভাবকের ফোন নম্বর ও সুনির্দিষ্ট ঠিকানা গোপন রাখা হয়।
            </p>
          </div>

          <Link
            href="/tuition/request"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
          >
            টিউটর খুঁজুন
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2" aria-label="এলাকা ফিল্টার">
          <Link
            href="/opportunities"
            className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              !activeArea
                ? "border-emerald-800 bg-emerald-800 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-emerald-700"
            }`}
          >
            সব এলাকা
          </Link>
          {rajshahiPrimaryAreas.map((area) => {
            const selected = activeArea === area;
            return (
              <Link
                key={area}
                href={`/opportunities?area=${encodeURIComponent(area)}`}
                className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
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

        {tuitions.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {tuitions.map((tuition) => (
              <TuitionOpportunityCard key={tuition.id} tuition={tuition} />
            ))}
          </div>
        ) : (
          <section className="mx-auto mt-10 max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-800">
              <SearchX className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              {activeArea
                ? `${getAreaLabel(activeArea)} এলাকায় এই মুহূর্তে কোনো প্রকাশিত টিউশন নেই`
                : "এখনো কোনো টিউশন প্রকাশিত হয়নি"}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              নতুন টিউশন অনুমোদিত হলে এখানে দেখা যাবে। আপনি চাইলে সব এলাকার তালিকা দেখতে পারেন।
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {activeArea && (
                <Link
                  href="/opportunities"
                  className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
                >
                  সব এলাকা দেখুন
                </Link>
              )}
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                হোমে ফিরুন
              </Link>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
