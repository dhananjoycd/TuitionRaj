import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, GitCompareArrows, GraduationCap } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getVerifiedPublicTutors } from "@/lib/tutors/public-tutors";

export const metadata: Metadata = {
  title: "টিউটর যোগ্যতা তুলনা",
  description: "সর্বোচ্চ ৩ জন ভেরিফাইড টিউটরের যোগ্যতা, অভিজ্ঞতা ও ফলাফল পাশাপাশি তুলনা করুন।",
};

export const dynamic = "force-dynamic";

export default async function CompareTutorsPage({
  searchParams,
}: {
  searchParams: Promise<{ u?: string }>;
}) {
  const query = await searchParams;
  const requestedUsernames = (query.u ?? "")
    .split(",")
    .map((u) => u.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 3);

  const tutors =
    requestedUsernames.length > 0
      ? await getVerifiedPublicTutors({ usernames: requestedUsernames, limit: 3 })
      : await getVerifiedPublicTutors({ limit: 3 });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Link
          href="/tutors"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          ভেরিফাইড টিউটর তালিকায় ফিরুন
        </Link>

        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
              গার্ডিয়ান সিদ্ধান্ত সহায়তা
            </span>
            <h1 className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl">
              ভেরিফাইড টিউটরদের পাশাপাশি তুলনা
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              শিক্ষাগত ফলাফল, অভিজ্ঞতা, পড়ানোর বিষয়, এলাকা ও সম্ভাব্য সম্মানী পাশাপাশি দেখে সেরা টিউটর বেছে নিন।
            </p>
          </div>

          <Link
            href="/tuition/request"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
          >
            টিউটর অনুরোধ পাঠান
          </Link>
        </div>

        {tutors.length === 0 ? (
          <section className="mx-auto mt-10 max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <h2 className="text-lg font-bold text-slate-900">তুলনার জন্য এখনো কোনো ভেরিফাইড টিউটর নেই</h2>
            <p className="mt-2 text-sm text-slate-600">
              ভেরিফাইড টিউটর যুক্ত হলে এখান থেকে সর্বোচ্চ ৩ জন টিউটরের যোগ্যতা পাশাপাশি তুলনা করতে পারবেন।
            </p>
          </section>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="w-44 p-4 text-xs font-bold text-slate-500 uppercase">তুলনার বিষয়</th>
                  {tutors.map((tutor) => (
                    <th key={tutor.username} className="p-4 align-top">
                      <div className="flex items-center gap-3">
                        {tutor.profilePhotoUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={tutor.profilePhotoUrl}
                            alt={tutor.fullName}
                            className="h-12 w-12 shrink-0 rounded-xl border border-emerald-200 object-cover"
                          />
                        ) : (
                          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                            <GraduationCap className="h-6 w-6" aria-hidden="true" />
                          </div>
                        )}
                        <div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            ID + সেলফি ভেরিফাইড
                          </span>
                          <p className="text-base font-bold text-slate-900">{tutor.fullName}</p>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                <CompareRow label="প্রতিষ্ঠান ও বিভাগ" values={tutors.map((t) => `${t.institution}${t.department ? ` (${t.department})` : ""}`)} />
                <CompareRow label="এইচএসসি (HSC)" values={tutors.map((t) => t.hscBackground || "উল্লেখ নেই")} />
                <CompareRow label="এসএসসি (SSC)" values={tutors.map((t) => t.sscBackground || "উল্লেখ নেই")} />
                <CompareRow label="পড়ানোর অভিজ্ঞতা" values={tutors.map((t) => (t.experienceYears > 0 ? `${t.experienceYears} বছর` : "নতুন"))} />
                <CompareRow label="পড়ানোর বিষয়" values={tutors.map((t) => t.preferredSubjects.join(", ") || "উল্লেখ নেই")} />
                <CompareRow label="শ্রেণি" values={tutors.map((t) => t.preferredClasses.join(", ") || "উল্লেখ নেই")} />
                <CompareRow label="এলাকা" values={tutors.map((t) => t.preferredAreaLabels.join(", ") || "রাজশাহী")} />
                <CompareRow label="পড়ানোর মাধ্যম" values={tutors.map((t) => t.teachingMode || "হোম টিউশন")} />
                <CompareRow label="সম্ভাব্য সম্মানী" values={tutors.map((t) => (t.expectedSalaryMin ? `${t.expectedSalaryMin} টাকা+` : "আলোচনা সাপেক্ষে"))} />
                <CompareRow label="বিশেষ অর্জন" values={tutors.map((t) => t.achievements.join(" • ") || "—")} />
                <tr>
                  <td className="p-4 font-semibold text-slate-600">সাব-পোর্টফোলিও</td>
                  {tutors.map((tutor) => (
                    <td key={tutor.username} className="p-4">
                      <Link
                        href={`/tutors/${tutor.username}`}
                        className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                      >
                        পূর্ণ প্রোফাইল দেখুন
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr>
      <td className="p-4 font-semibold text-slate-600">{label}</td>
      {values.map((value, idx) => (
        <td key={idx} className="p-4 text-slate-800">
          {value}
        </td>
      ))}
    </tr>
  );
}
