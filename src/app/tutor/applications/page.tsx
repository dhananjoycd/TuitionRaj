import type { Metadata } from "next";
import Link from "next/link";
import { Lock, MapPin, PhoneCall, Unlock } from "lucide-react";
import { withdrawTutorApplication } from "@/app/tutor/applications/actions";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getTutorApplicationsDto } from "@/lib/applications/tutor-applications";
import { requireTutor } from "@/lib/require-tutor";
import { getTutorApplicationStatusInfo } from "@/lib/status-labels";

export const metadata: Metadata = {
  title: "আমার টিউশন আবেদন",
};

export const dynamic = "force-dynamic";

const feedbackMessages: Record<string, { tone: string; text: string }> = {
  withdrawn: {
    tone: "border-emerald-200 bg-emerald-50 text-emerald-900",
    text: "আবেদন সফলভাবে প্রত্যাহার করা হয়েছে এবং সংরক্ষিত ক্রেডিট আপনার ওয়ালেটে ফেরত দেওয়া হয়েছে।",
  },
  locked: {
    tone: "border-amber-200 bg-amber-50 text-amber-900",
    text: "পর্যালোচনা বা নির্বাচনের পর্যায়ে পৌঁছানোর পর আবেদন আর প্রত্যাহার করা যায় না।",
  },
  failed: {
    tone: "border-rose-200 bg-rose-50 text-rose-800",
    text: "আবেদন প্রত্যাহার করা যায়নি।",
  },
  invalid: {
    tone: "border-rose-200 bg-rose-50 text-rose-800",
    text: "আবেদনের তথ্য সঠিক নয়।",
  },
};

export default async function TutorApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ feedback?: string }>;
}) {
  const tutor = await requireTutor();
  const query = await searchParams;
  const feedback = query.feedback ? feedbackMessages[query.feedback] : null;
  const applications = await getTutorApplicationsDto(tutor.id);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold text-slate-500">
          <Link href="/tutor" className="hover:text-emerald-800">ড্যাশবোর্ড</Link> / আমার আবেদন
        </p>
        <h1 className="mt-2 text-2xl font-bold text-emerald-950">আমার টিউশন আবেদনসমূহ</h1>

        {feedback && (
          <div role="status" className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${feedback.tone}`}>
            {feedback.text}
          </div>
        )}

        {applications.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">আপনি এখনো কোনো টিউশনে আবেদন করেননি।</p>
            <Link href="/opportunities" className="mt-4 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900">
              লাইভ টিউশন দেখুন
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {applications.map((app) => {
              const statusInfo = getTutorApplicationStatusInfo(
                app.status,
                app.creditsReserved,
                app.contactUnlocked,
              );
              const isLocked =
                app.status === "UNDER_REVIEW" ||
                app.status === "SHORTLISTED" ||
                app.status === "SELECTED";

              return (
                <article key={app.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${statusInfo.tone}`}>
                        {statusInfo.label}
                      </span>
                      <h2 className="mt-2 text-lg font-bold text-slate-900">
                        {app.tuition.classLevel} · {app.tuition.areaLabel}
                      </h2>
                      <p className="text-xs text-slate-500">
                        টিউশন কোড: <span className="font-mono font-semibold text-slate-700 tabular-nums">{app.tuition.referenceCode}</span> · বিষয়: {app.tuition.subjects.join(", ")}
                      </p>
                    </div>
                    <div className="text-right text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">
                        {app.tuition.budgetRange || "আলোচনা সাপেক্ষে"}
                      </p>
                      {app.creditsReserved > 0 && (
                        <p className="mt-0.5">ক্রেডিট: {app.creditsReserved}</p>
                      )}
                    </div>
                  </div>

                  <div className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${statusInfo.tone}`}>
                    <p className="font-semibold">{statusInfo.description}</p>
                    {statusInfo.nextStep && <p className="mt-0.5 opacity-90">{statusInfo.nextStep}</p>}
                  </div>

                  {app.reviewNote && (
                    <p className="mt-2.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs text-slate-700">
                      <strong>অ্যাডমিনের নোট:</strong> {app.reviewNote}
                    </p>
                  )}

                  {app.coverNote && (
                    <p className="mt-2.5 text-sm text-slate-700">
                      <span className="text-xs font-semibold text-slate-500">আপনার বার্তা:</span> {app.coverNote}
                    </p>
                  )}

                  {app.guardianContact ? (
                    <div className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50/80 p-4 text-sm text-emerald-950">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                        <Unlock className="h-4 w-4" aria-hidden="true" />
                        অভিভাবকের যোগাযোগ তথ্য (অনুমোদিত ও আনলককৃত)
                      </p>
                      <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                        <div>
                          <dt className="text-xs text-emerald-800">অভিভাবক</dt>
                          <dd className="font-semibold">{app.guardianContact.guardianName || "অভিভাবক"}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-emerald-800">মোবাইল নম্বর</dt>
                          <dd>
                            <a
                              href={`tel:${app.guardianContact.contactPhone}`}
                              className="inline-flex items-center gap-1.5 font-bold text-emerald-900 underline"
                            >
                              <PhoneCall className="h-4 w-4" aria-hidden="true" />
                              {app.guardianContact.contactPhone}
                            </a>
                          </dd>
                        </div>
                        {app.guardianContact.exactAddress && (
                          <div className="sm:col-span-2">
                            <dt className="text-xs text-emerald-800">সুনির্দিষ্ট ঠিকানা</dt>
                            <dd className="flex items-start gap-1.5 font-medium">
                              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                              {app.guardianContact.exactAddress}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  ) : (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      অভিভাবকের ফোন নম্বর ও ঠিকানা নির্বাচিত হওয়ার আগে গোপন থাকে।
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <Link href={`/opportunities/${app.tuition.id}`} className="text-xs font-bold text-emerald-800 hover:underline">
                      টিউশনের বিবরণ দেখুন
                    </Link>

                    {app.status === "APPLIED" ? (
                      <form action={withdrawTutorApplication}>
                        <input type="hidden" name="applicationId" value={app.id} />
                        <button type="submit" className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                          আবেদন প্রত্যাহার করুন (১০০% ক্রেডিট ফেরত)
                        </button>
                      </form>
                    ) : isLocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        প্রত্যাহার লক করা আছে
                      </span>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
