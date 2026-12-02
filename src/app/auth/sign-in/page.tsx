import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LockKeyhole, ShieldCheck, UserCheck } from "lucide-react";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TutorSignInForm } from "@/app/auth/sign-in/tutor-sign-in-form";

export const metadata: Metadata = {
  title: "টিউটর লগইন ও প্রবেশ নির্দেশিকা",
  description: "TuitionRaj.com টিউটর পোর্টালে লগইন করুন।",
};

export const dynamic = "force-dynamic";

export default async function TutorSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ tuition?: string; next?: string }>;
}) {
  const session = await auth();
  if (session?.user?.role === UserRole.TUTOR) {
    redirect("/tutor");
  }

  const query = await searchParams;
  const requestedTuition = query.tuition?.trim();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            টিউটর অ্যাকাউন্ট (সাধারণ ব্যবহারকারী)
          </span>

          <h1 className="mt-3 text-2xl font-bold text-emerald-950">টিউটর লগইন</h1>
          <p className="mt-1 text-sm text-slate-600">
            আপনার টিউটর প্রোফাইল, ভেরিফিকেশন ও টিউশন আবেদন দেখতে ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন।
          </p>

          {session?.user?.role === UserRole.ADMIN && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950">
              আপনি বর্তমানে <strong>অ্যাডমিন</strong> হিসেবে লগইন আছেন।{" "}
              <Link href="/admin/requests" className="font-bold underline">
                অ্যাডমিন ড্যাশবোর্ডে যান →
              </Link>
            </div>
          )}

          {requestedTuition && (
            <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-900">
              টিউশন কোড <strong>{requestedTuition}</strong>-এ আবেদন করতে লগইন করুন অথবা নতুন অ্যাকাউন্ট খুলুন।
            </p>
          )}

          <div className="mt-6">
            <TutorSignInForm nextPath={query.next} />
          </div>

          <div className="mt-6 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
            <p className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>
                <strong>অভিভাবকদের জন্য:</strong> কোনো লগইন বা অ্যাকাউন্টের প্রয়োজন নেই —{" "}
                <Link href="/tuition/request" className="font-bold text-emerald-800 hover:underline">
                  সরাসরি টিউশন অনুরোধ জানান
                </Link>
              </span>
            </p>
            <p className="flex items-start gap-2">
              <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span>
                <strong>অ্যাডমিন প্রবেশ:</strong> অনুমোদিত কর্মীদের ২-ধাপের লগইন —{" "}
                <Link href="/admin/sign-in" className="font-bold text-slate-800 hover:text-emerald-800 hover:underline">
                  অ্যাডমিন পোর্টাল →
                </Link>
              </span>
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
