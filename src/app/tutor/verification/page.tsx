import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TutorVerificationForm } from "@/app/tutor/verification/verification-form";
import { requireTutor } from "@/lib/require-tutor";

export const metadata: Metadata = {
  title: "টিউটর আইডি ভেরিফিকেশন",
};

export const dynamic = "force-dynamic";

export default async function TutorVerificationPage() {
  const tutor = await requireTutor();
  const { profile } = tutor;
  const canSubmit =
    profile.verificationStatus === "NOT_SUBMITTED" ||
    profile.verificationStatus === "NEEDS_RESUBMISSION" ||
    profile.verificationStatus === "REJECTED";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold text-slate-500">
          <Link href="/tutor" className="hover:text-emerald-800">ড্যাশবোর্ড</Link> / আইডি ভেরিফিকেশন
        </p>

        <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            টিউটর ভেরিফিকেশন
          </span>

          <h1 className="mt-3 text-2xl font-bold text-emerald-950">পরিচয়পত্র যাচাইকরণ</h1>
          <p className="mt-1 text-sm text-slate-600">
            বর্তমান অবস্থা: <strong className="text-slate-900">{profile.verificationStatus}</strong>
          </p>

          {profile.verificationNote && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <strong>অ্যাডমিনের মন্তব্য:</strong> {profile.verificationNote}
            </div>
          )}

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              আপনার স্টুডেন্ট আইডি কার্ড বা এনআইডি শুধুমাত্র অ্যাডমিন যাচাইয়ের জন্য প্রাইভেট স্টোরেজে রাখা হয়। কোনো পাবলিক পোর্টফোলিও বা তালিকায় এটি দেখানো হয় না।
            </span>
          </div>

          <div className="mt-6">
            {canSubmit ? (
              <TutorVerificationForm />
            ) : (
              <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
                {profile.verificationStatus === "PENDING"
                  ? "আপনার নথি ইতিমধ্যে জমা হয়েছে এবং পর্যালোচনার অপেক্ষায় রয়েছে।"
                  : profile.verificationStatus === "APPROVED"
                    ? "অভিনন্দন! আপনার ভেরিফিকেশন অনুমোদিত হয়েছে।"
                    : "বর্তমানে নতুন নথি জমা দেওয়া যাচ্ছে না।"}
              </p>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
