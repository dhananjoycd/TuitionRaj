import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  BookOpenCheck,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Coins,
  ExternalLink,
  FileUp,
  LogOut,
  ShieldAlert,
  UserCog,
} from "lucide-react";
import { TutorVerificationStatus } from "@/generated/prisma/client";
import { tutorSignOut } from "@/app/auth/actions";
import { CopyPortfolioButton } from "@/components/copy-portfolio-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAreaLabel } from "@/lib/areas";
import { requireTutor } from "@/lib/require-tutor";
import { resolvePublicProfilePhotoUrl } from "@/lib/storage/r2-client";

export const metadata: Metadata = {
  title: "টিউটর ড্যাশবোর্ড",
};

export const dynamic = "force-dynamic";

const statusDetails: Record<TutorVerificationStatus, { label: string; tone: string; hint: string }> = {
  NOT_SUBMITTED: {
    label: "ভেরিফিকেশন জমা হয়নি",
    tone: "bg-amber-50 text-amber-900 border-amber-200",
    hint: "টিউশনে আবেদন ও ভেরিফাইড ব্যাজ পেতে আপনার স্টুডেন্ট আইডি কার্ড ও লাইভ সেলফি জমা দিন।",
  },
  PENDING: {
    label: "পর্যালোচনার অপেক্ষায়",
    tone: "bg-sky-50 text-sky-900 border-sky-200",
    hint: "আপনার জমা দেওয়া নথি অ্যাডমিন টিম যাচাই করছে।",
  },
  NEEDS_RESUBMISSION: {
    label: "পুনরায় নথি জমা দিন",
    tone: "bg-amber-50 text-amber-900 border-amber-200",
    hint: "অ্যাডমিনের মন্তব্য দেখে পরিষ্কার নথি আবার আপলোড করুন।",
  },
  APPROVED: {
    label: "ভেরিফাইড টিউটর",
    tone: "bg-emerald-50 text-emerald-900 border-emerald-200",
    hint: "আপনার অ্যাকাউন্ট অনুমোদিত হয়েছে। পোর্টফোলিও চালু থাকলে প্রোফাইল পাবলিকলি দেখা যাবে।",
  },
  REJECTED: {
    label: "ভেরিফিকেশন বাতিল",
    tone: "bg-rose-50 text-rose-900 border-rose-200",
    hint: "মন্তব্য অনুযায়ী সঠিক তথ্যসহ পুনরায় আবেদন করতে পারেন।",
  },
  SUSPENDED: {
    label: "অ্যাকাউন্ট স্থগিত",
    tone: "bg-rose-50 text-rose-900 border-rose-200",
    hint: "বিস্তারিত জানতে সাপোর্ট টিমের সাথে যোগাযোগ করুন।",
  },
};

export default async function TutorDashboardPage() {
  const tutor = await requireTutor();
  const { profile } = tutor;
  const statusInfo = statusDetails[profile.verificationStatus];
  const portfolioLive = profile.portfolioEnabled && profile.verificationStatus === "APPROVED";
  const photoUrl = resolvePublicProfilePhotoUrl(profile.profilePhotoKey);
  const siteBaseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tuitionraj.com").replace(/\/+$/, "");
  const portfolioUrl = `${siteBaseUrl}/${profile.username}`;

  const checklist = [
    {
      label: "প্রোফাইল ছবি আপলোড করুন",
      done: Boolean(profile.profilePhotoKey),
      href: "/tutor/profile",
    },
    {
      label: "শিক্ষাগত যোগ্যতা ও পরিচিতি লিখুন",
      done: Boolean(profile.institution && (profile.department || profile.hscBackground) && profile.bio),
      href: "/tutor/profile",
    },
    {
      label: "পছন্দের এলাকা, বিষয় ও শ্রেণি বাছাই করুন",
      done:
        profile.preferredAreas.length > 0 &&
        profile.preferredSubjects.length > 0 &&
        profile.preferredClasses.length > 0,
      href: "/tutor/profile",
    },
    {
      label: "আইডি কার্ড ও লাইভ ক্যামেরা সেলফি জমা দিন",
      done: profile.verificationStatus !== "NOT_SUBMITTED",
      href: "/tutor/verification",
    },
    {
      label: "অ্যাডমিন অনুমোদন ও ভেরিফাইড ব্যাজ অর্জন",
      done: profile.verificationStatus === "APPROVED",
      href: "/tutor/verification",
    },
  ];
  const completedCount = checklist.filter((item) => item.done).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            {photoUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={photoUrl}
                alt={profile.fullName}
                className="h-14 w-14 shrink-0 rounded-2xl border border-emerald-200 object-cover shadow-xs"
              />
            )}
            <div>
              <p className="text-xs font-semibold text-emerald-800">টিউটর ড্যাশবোর্ড</p>
              <h1 className="mt-0.5 text-2xl font-bold text-slate-900 sm:text-3xl">
                স্বাগতম, {profile.fullName}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {profile.institution} · <code className="font-mono text-xs">tuitionraj.com/{profile.username}</code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyPortfolioButton portfolioUrl={portfolioUrl} />
            <form action={tutorSignOut}>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                সাইন আউট
              </button>
            </form>
          </div>
        </div>

        <section className={`mt-6 rounded-2xl border p-5 ${statusInfo.tone}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {profile.verificationStatus === "APPROVED" ? (
                <BadgeCheck className="h-6 w-6 text-emerald-700" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              )}
              <div>
                <h2 className="text-base font-bold sm:text-lg">{statusInfo.label}</h2>
                <p className="text-xs opacity-90 sm:text-sm">{statusInfo.hint}</p>
              </div>
            </div>

            {profile.verificationStatus !== "APPROVED" && profile.verificationStatus !== "PENDING" && (
              <Link
                href="/tutor/verification"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900 sm:text-sm"
              >
                <FileUp className="h-4 w-4" aria-hidden="true" />
                নথি জমা দিন
              </Link>
            )}
          </div>

          {profile.verificationNote && (
            <p className="mt-3 rounded-xl bg-white/70 px-3.5 py-2 text-xs font-medium sm:text-sm">
              অ্যাডমিন মন্তব্য: {profile.verificationNote}
            </p>
          )}
        </section>

        {completedCount < checklist.length && (
          <section className="mt-6 rounded-2xl border border-emerald-200 bg-white p-5 shadow-2xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-emerald-950">ভেরিফাইড ব্যাজ প্রোফাইল চেকলিস্ট</h2>
                <p className="text-xs text-slate-600">
                  সবগুলো ধাপ সম্পন্ন করলে আপনার প্রোফাইলে ভেরিফাইড ব্যাজ যুক্ত হবে এবং টিউশনে আবেদন করতে পারবেন।
                </p>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                {completedCount} / {checklist.length} সম্পন্ন
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-700 transition-all"
                style={{ width: `${Math.round((completedCount / checklist.length) * 100)}%` }}
              />
            </div>

            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {checklist.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                      item.done
                        ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {item.done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                      {item.label}
                    </span>
                    {!item.done && <span className="text-xs font-bold text-emerald-800">সম্পন্ন করুন →</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Link
            href="/tutor/profile"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
          >
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                <UserCog className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">প্রোফাইল ও পোর্টফোলিও</h2>
              <p className="mt-1 text-sm text-slate-600">
                প্রতিষ্ঠান, পড়ানোর বিষয়, পছন্দের এলাকা ও পাবলিক পোর্টফোলিও সেটিংস আপডেট করুন।
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-emerald-800">প্রোফাইল সম্পাদনা →</span>
          </Link>

          <Link
            href="/tutor/verification"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
          >
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                <FileUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">আইডি ভেরিফিকেশন</h2>
              <p className="mt-1 text-sm text-slate-600">
                RU/RUET/RMC বা কলেজের স্টুডেন্ট আইডি কার্ড নিরাপদ প্রাইভেট স্টোরেজে জমা দিন।
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-emerald-800">ভেরিফিকেশন পাতা →</span>
          </Link>

          <Link
            href="/opportunities"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
          >
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                <BookOpenCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">লাইভ টিউশন বোর্ড</h2>
              <p className="mt-1 text-sm text-slate-600">
                রাজশাহীর এলাকাভিত্তিক প্রকাশিত টিউশনগুলো ব্রাউজ করুন।
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-emerald-800">টিউশন দেখুন →</span>
          </Link>

          <Link
            href="/tutor/applications"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
          >
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">আমার আবেদনসমূহ</h2>
              <p className="mt-1 text-sm text-slate-600">
                আবেদনের বর্তমান অবস্থা দেখুন বা প্রয়োজন হলে প্রত্যাহার করুন।
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-emerald-800">আবেদন তালিকা →</span>
          </Link>

          <Link
            href="/tutor/wallet"
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-md"
          >
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                <Coins className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-lg font-bold text-slate-900">ওয়ালেট ও ক্রেডিট</h2>
              <p className="mt-1 text-sm text-slate-600">
                ক্রেডিট ব্যালেন্স, লেজার ও bKash/Nagad টপ-আপ জমা দেখুন।
              </p>
            </div>
            <span className="mt-4 text-xs font-bold text-emerald-800">ওয়ালেট খুলুন →</span>
          </Link>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">প্রোফাইল সারাংশ</h2>
              <p className="text-xs text-slate-500">আপনার মোবাইল নম্বর ({profile.phone}) শুধু অ্যাকাউন্ট ও অ্যাডমিন যাচাইয়ের জন্য সংরক্ষিত।</p>
            </div>

            {portfolioLive ? (
              <Link
                href={`/${profile.username}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
              >
                পাবলিক পোর্টফোলিও দেখুন
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                ভেরিফিকেশন অনুমোদন ও পোর্টফোলিও চালু হলে পাবলিক লিংক সক্রিয় হবে
              </span>
            )}
          </div>

          <dl className="mt-4 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">পছন্দের এলাকা</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {profile.preferredAreas.length > 0
                  ? profile.preferredAreas.map(getAreaLabel).join(", ")
                  : "নির্বাচন করা হয়নি"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">বিষয়সমূহ</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {profile.preferredSubjects.length > 0
                  ? profile.preferredSubjects.join(", ")
                  : "উল্লেখ করা হয়নি"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">শ্রেণি</dt>
              <dd className="mt-1 font-medium text-slate-800">
                {profile.preferredClasses.length > 0
                  ? profile.preferredClasses.join(", ")
                  : "উল্লেখ করা হয়নি"}
              </dd>
            </div>
          </dl>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
