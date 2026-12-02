import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, GraduationCap, MapPin } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "ভেরিফাইড টিউটর তালিকা",
  description: "রাজশাহীর ভেরিফাইড হোম টিউটরদের পাবলিক পোর্টফোলিও।",
};

export const dynamic = "force-dynamic";

export default async function PublicTutorsDirectoryPage() {
  const prisma = getPrisma();
  const tutors = await prisma.tutorProfile.findMany({
    where: {
      portfolioEnabled: true,
      verificationStatus: "APPROVED",
    },
    orderBy: { verifiedAt: "desc" },
    take: 24,
    select: {
      username: true,
      fullName: true,
      institution: true,
      department: true,
      preferredAreas: true,
      preferredSubjects: true,
    },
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
              ভেরিফাইড হোম টিউটর তালিকা
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              শুধুমাত্র আইডি ভেরিফাইড ও পোর্টফোলিও চালু থাকা টিউটরদের অনুমোদিত তথ্য এখানে দেখানো হয়েছে।
            </p>
          </div>
          <Link
            href="/tuition/request"
            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
          >
            টিউটর খুঁজতে অনুরোধ পাঠান
          </Link>
        </div>

        {tutors.length === 0 ? (
          <section className="mx-auto mt-10 max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <h2 className="text-lg font-bold text-slate-900">এখনো কোনো পাবলিক টিউটর প্রোফাইল প্রকাশিত হয়নি</h2>
            <p className="mt-2 text-sm text-slate-600">
              টিউটররা ভেরিফিকেশন সম্পন্ন করে পোর্টফোলিও চালু করলে এখানে দেখা যাবে।
            </p>
          </section>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tutors.map((tutor) => (
              <article key={tutor.username} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    ভেরিফাইড টিউটর
                  </span>
                  <h2 className="mt-3 text-lg font-bold text-slate-900">{tutor.fullName}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <GraduationCap className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    {tutor.institution}
                    {tutor.department ? ` · ${tutor.department}` : ""}
                  </p>
                  {tutor.preferredAreas.length > 0 && (
                    <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-600">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                      {tutor.preferredAreas.map(getAreaLabel).join(", ")}
                    </p>
                  )}
                  {tutor.preferredSubjects.length > 0 && (
                    <p className="mt-2 text-xs text-slate-500">
                      বিষয়: {tutor.preferredSubjects.slice(0, 5).join(", ")}
                    </p>
                  )}
                </div>

                <Link
                  href={`/tutors/${tutor.username}`}
                  className="mt-4 inline-flex items-center justify-center rounded-xl border border-emerald-800/20 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                >
                  পোর্টফোলিও দেখুন
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
