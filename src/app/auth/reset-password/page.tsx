import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ResetPasswordForm } from "@/app/auth/reset-password/reset-password-form";

export const metadata: Metadata = {
  title: "নতুন পাসওয়ার্ড সেট করুন",
};

export const dynamic = "force-dynamic";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const query = await searchParams;
  const token = query.token?.trim() ?? "";
  const validTokenShape = /^[a-f0-9]{64}$/.test(token);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-emerald-950">নতুন পাসওয়ার্ড নির্ধারণ</h1>
          {validTokenShape ? (
            <div className="mt-5">
              <ResetPasswordForm token={token} />
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                পাসওয়ার্ড রিসেট লিংকটি সঠিক নয় বা অসম্পূর্ণ।
              </p>
              <Link
                href="/auth/forgot-password"
                className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900"
              >
                নতুন রিসেট লিংক নিন
              </Link>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
