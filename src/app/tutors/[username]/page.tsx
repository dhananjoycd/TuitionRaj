import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, BookOpen, GraduationCap, MapPin } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `${username} — ভেরিফাইড টিউটর প্রোফাইল`,
    description: `TuitionRaj.com-এ ভেরিফাইড হোম টিউটর পোর্টফোলিও।`,
  };
}

export default async function PublicTutorPortfolioPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const cleanUsername = username.trim().toLowerCase();
  if (!/^[a-z0-9-]{3,24}$/.test(cleanUsername)) {
    notFound();
  }

  const prisma = getPrisma();
  const profile = await prisma.tutorProfile.findFirst({
    where: {
      username: cleanUsername,
      portfolioEnabled: true,
      verificationStatus: "APPROVED",
    },
    select: {
      username: true,
      fullName: true,
      institution: true,
      department: true,
      academicYear: true,
      bio: true,
      preferredAreas: true,
      preferredSubjects: true,
      preferredClasses: true,
    },
  });

  if (!profile) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                ভেরিফাইড টিউটর
              </span>
              <h1 className="mt-3 text-2xl font-bold text-emerald-950 sm:text-3xl">
                {profile.fullName}
              </h1>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-600">
                <GraduationCap className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                {profile.institution}
                {profile.department ? ` · ${profile.department}` : ""}
                {profile.academicYear ? ` (${profile.academicYear})` : ""}
              </p>
            </div>
            <span className="rounded-xl bg-slate-100 px-3 py-1.5 font-mono text-xs text-slate-600">
              {profile.username}.tuitionraj.com
            </span>
          </div>

          {profile.bio && (
            <section className="mt-6">
              <h2 className="text-sm font-bold text-slate-500">পরিচিতি ও অভিজ্ঞতা</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                {profile.bio}
              </p>
            </section>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                পড়ানোর এলাকা
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                {profile.preferredAreas.length > 0
                  ? profile.preferredAreas.map(getAreaLabel).join(", ")
                  : "রাজশাহী শহর"}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <BookOpen className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                বিষয় ও শ্রেণি
              </h2>
              <p className="mt-2 text-sm text-slate-700">
                {[...profile.preferredSubjects, ...profile.preferredClasses].join(", ") || "আলোচনা সাপেক্ষে"}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl bg-emerald-950 p-5 text-white sm:flex-row">
            <div>
              <h2 className="text-base font-bold">এই টিউটর বা সমমানের টিউটর খুঁজছেন?</h2>
              <p className="mt-0.5 text-xs text-emerald-100/90">
                টিউশন রিকোয়েস্ট পাঠালে আমাদের প্রতিনিধি আপনার সাথে সরাসরি যোগাযোগ করবেন।
              </p>
            </div>
            <Link
              href="/tuition/request"
              className="shrink-0 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-50"
            >
              টিউশন অনুরোধ পাঠান
            </Link>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
