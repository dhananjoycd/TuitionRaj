import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Banknote, BookOpen, CalendarDays, CheckCircle2, Hash, Lock, MapPin, ShieldAlert } from "lucide-react";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { ApplyTuitionForm } from "@/app/opportunities/[id]/apply-form";
import { CopyCodeButton } from "@/components/copy-code-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";
import { getTutorApplicationStatusInfo } from "@/lib/status-labels";
import { getApplicationCreditCost } from "@/lib/wallet/ledger";

export const metadata: Metadata = {
  title: "টিউশনের বিস্তারিত",
};

export const dynamic = "force-dynamic";

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(id)) {
    notFound();
  }

  const prisma = getPrisma();
  const tuition = await prisma.guardianRequest.findFirst({
    where: { id, status: "PUBLISHED" },
    select: {
      id: true,
      referenceCode: true,
      area: true,
      classLevel: true,
      curriculum: true,
      subjects: true,
      scheduleDays: true,
      scheduleDetails: true,
      budgetRange: true,
      creditCost: true,
      createdAt: true,
    },
  });

  if (!tuition) {
    notFound();
  }

  const session = await auth();
  let tutorVerificationStatus: string | null = null;
  let existingApplication: {
    status: "APPLIED" | "UNDER_REVIEW" | "SHORTLISTED" | "SELECTED" | "REJECTED" | "WITHDRAWN" | "CANCELLED" | "TUTOR_WITHDRAWN" | "TUITION_CANCELLED";
    creditsReserved: number;
    contactUnlockedAt: Date | null;
  } | null = null;

  if (session?.user?.id && session.user.role === UserRole.TUTOR) {
    const [profile, existingApp] = await Promise.all([
      prisma.tutorProfile.findUnique({
        where: { userId: session.user.id },
        select: { verificationStatus: true },
      }),
      prisma.tuitionApplication.findUnique({
        where: {
          guardianRequestId_tutorUserId: {
            guardianRequestId: tuition.id,
            tutorUserId: session.user.id,
          },
        },
        select: { status: true, creditsReserved: true, contactUnlockedAt: true },
      }),
    ]);
    tutorVerificationStatus = profile?.verificationStatus ?? null;
    existingApplication = existingApp ?? null;
  }

  const creditCost =
    tuition.creditCost !== null && tuition.creditCost >= 0
      ? tuition.creditCost
      : getApplicationCreditCost();
  const existingStatusInfo = existingApplication
    ? getTutorApplicationStatusInfo(
        existingApplication.status,
        existingApplication.creditsReserved,
        existingApplication.status === "SELECTED" || existingApplication.contactUnlockedAt !== null,
      )
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <Link href="/opportunities" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-800">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          সব টিউশন তালিকায় ফিরুন
        </Link>

        <article className="mt-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {getAreaLabel(tuition.area)}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-bold tracking-wide text-slate-700 tabular-nums">
                <Hash className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                টিউশন কোড: {tuition.referenceCode}
              </span>
              <CopyCodeButton code={tuition.referenceCode} label="কপি" compact />
            </div>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-emerald-950 sm:text-3xl">
            {tuition.classLevel}
            {tuition.curriculum ? ` · ${tuition.curriculum}` : ""}
          </h1>

          <dl className="mt-6 grid gap-4 border-y border-slate-100 py-5 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">বিষয়</dt>
                <dd className="mt-0.5 font-semibold text-slate-900">{tuition.subjects.join(", ")}</dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">মাসিক সম্মানী</dt>
                <dd className="mt-0.5 font-semibold text-emerald-900">
                  {tuition.budgetRange || "সম্মানী আলোচনা সাপেক্ষে"}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-2.5 sm:col-span-2">
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <div>
                <dt className="text-xs text-slate-500">পড়ানোর দিন ও সময়</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {tuition.scheduleDays.join(", ")}
                  {tuition.scheduleDetails ? ` (${tuition.scheduleDetails})` : ""}
                </dd>
              </div>
            </div>
          </dl>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              অভিভাবকের ফোন নম্বর ও সুনির্দিষ্ট ঠিকানা নিরাপত্তার স্বার্থে গোপন রাখা হয়েছে। অনুমোদিত প্রক্রিয়া ছাড়া তা প্রকাশ করা হয় না।
            </span>
          </div>

          <div className="mt-6">
            {!tutorVerificationStatus ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-600">আবেদন করতে টিউটর অ্যাকাউন্টে লগইন বা রেজিস্ট্রেশন করুন।</p>
                <Link
                  href={`/auth/sign-in?tuition=${encodeURIComponent(tuition.referenceCode)}&next=${encodeURIComponent(`/opportunities/${tuition.id}`)}`}
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900"
                >
                  টিউটর লগইন করুন
                </Link>
              </div>
            ) : existingStatusInfo ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-950">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <span>{existingStatusInfo.description}</span>
                </span>
                <Link href="/tutor/applications" className="text-xs font-bold text-emerald-800 underline">
                  আমার আবেদনগুলো দেখুন
                </Link>
              </div>
            ) : tutorVerificationStatus !== "APPROVED" ? (
              <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-amber-950">
                  <ShieldAlert className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>এই টিউশনে আবেদন করতে আগে আপনার টিউটর আইডি ভেরিফিকেশন অনুমোদন হতে হবে।</span>
                </div>
                <Link
                  href="/tutor/verification"
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                >
                  ভেরিফিকেশন দেখুন
                </Link>
              </div>
            ) : (
              <ApplyTuitionForm guardianRequestId={tuition.id} creditCost={creditCost} />
            )}
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
