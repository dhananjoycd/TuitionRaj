import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";
import { signOutCurrentUserToAdminLogin } from "./actions";
import { AdminSignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "অ্যাডমিন লগইন" };
export const dynamic = "force-dynamic";

export default async function AdminSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user?.role === UserRole.ADMIN) {
    redirect("/admin/requests");
  }

  const query = await searchParams;
  const prisma = getPrisma();
  const adminCount = await prisma.user.count({ where: { role: UserRole.ADMIN } });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          হোমপেজে ফিরুন
        </Link>

        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            শুধুমাত্র অনুমোদিত অ্যাডমিন
          </span>

          <h1 className="mt-3 text-2xl font-bold text-emerald-950">অ্যাডমিন পোর্টাল লগইন</h1>
          <p className="mt-1 text-sm text-slate-600">
            অভিভাবকের অনুরোধ, টিউটর ভেরিফিকেশন ও পেমেন্ট পরিচালনার জন্য ইমেইল, পাসওয়ার্ড এবং Authenticator অ্যাপের ৬ অঙ্কের কোড প্রয়োজন।
          </p>

          {query.error === "access" && (
            <div role="alert" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
              অ্যাডমিন ড্যাশবোর্ডে প্রবেশের জন্য সঠিক অ্যাডমিন অ্যাকাউন্ট ও ২-ধাপের (TOTP) যাচাইকরণ প্রয়োজন।
            </div>
          )}

          {session?.user?.role === UserRole.TUTOR ? (
            <div className="mt-5 space-y-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p>
                আপনি বর্তমানে একটি <strong>টিউটর অ্যাকাউন্ট</strong> দিয়ে লগইন আছেন। অ্যাডমিন প্যানেলে প্রবেশ করতে আগে টিউটর সেশন থেকে সাইন আউট করুন।
              </p>
              <div className="flex flex-wrap gap-2.5">
                <form action={signOutCurrentUserToAdminLogin}>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900 cursor-pointer"
                  >
                    সাইন আউট করে অ্যাডমিন লগইন করুন
                  </button>
                </form>
                <Link
                  href="/tutor"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  টিউটর ড্যাশবোর্ডে যান
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <AdminSignInForm />
            </div>
          )}

          {adminCount === 0 && (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
              <p className="flex items-center gap-1.5 font-bold">
                <KeyRound className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                এখনো কোনো অ্যাডমিন অ্যাকাউন্ট তৈরি হয়নি
              </p>
              <p className="mt-1 text-slate-700">
                প্রথমবার অ্যাডমিন অ্যাকাউন্ট ও ২-ধাপের নিরাপত্তা সেটআপ করতে{" "}
                <Link href="/admin/setup" className="font-bold text-emerald-800 underline">
                  প্রাথমিক অ্যাডমিন সেটআপ (/admin/setup)
                </Link>{" "}
                পৃষ্ঠায় যান।
              </p>
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            সাধারণ টিউটর বা অভিভাবক?{" "}
            <Link href="/auth/sign-in" className="font-bold text-emerald-800 hover:underline">
              টিউটর লগইনে যান
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
