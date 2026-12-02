import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TutorRegisterForm } from "@/app/auth/register/tutor-register-form";

export const metadata: Metadata = {
  title: "টিউটর রেজিস্ট্রেশন",
  description: "TuitionRaj.com-এ নতুন টিউটর অ্যাকাউন্ট তৈরি করুন।",
};

export const dynamic = "force-dynamic";

export default async function TutorRegisterPage() {
  const session = await auth();
  if (session?.user?.role === UserRole.TUTOR) {
    redirect("/tutor");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-lg px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            ফ্রি টিউটর অ্যাকাউন্ট
          </span>

          <h1 className="mt-3 text-2xl font-bold text-emerald-950">টিউটর রেজিস্ট্রেশন</h1>
          <p className="mt-1 text-sm text-slate-600">
            প্রোফাইল তৈরি করে স্টুডেন্ট আইডি কার্ড ভেরিফিকেশন জমা দিন এবং রাজশাহীর টিউশনগুলোতে আবেদন করুন।
          </p>

          <div className="mt-6">
            <TutorRegisterForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
