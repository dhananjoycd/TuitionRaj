import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ForgotPasswordForm } from "@/app/auth/forgot-password/forgot-password-form";

export const metadata: Metadata = {
  title: "পাসওয়ার্ড পুনরুদ্ধার",
};

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-emerald-950">পাসওয়ার্ড ভুলে গেছেন?</h1>
          <p className="mt-1 text-sm text-slate-600">
            আপনার নিবন্ধিত টিউটর ইমেইল দিন। রিসেট করার লিংক পাঠানো হবে।
          </p>
          <div className="mt-6">
            <ForgotPasswordForm />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
