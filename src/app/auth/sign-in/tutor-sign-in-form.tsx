"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { LogIn } from "lucide-react";
import { tutorSignIn, type TutorAuthActionState } from "@/app/auth/actions";
import { PasswordInput } from "@/components/password-input";

const initialState: TutorAuthActionState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-900 disabled:opacity-60 cursor-pointer"
    >
      <LogIn className="h-4 w-4" aria-hidden="true" />
      {pending ? "লগইন হচ্ছে…" : "টিউটর লগইন করুন"}
    </button>
  );
}

export function TutorSignInForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction] = useActionState(tutorSignIn, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {nextPath && <input type="hidden" name="next" value={nextPath} />}

      {state.error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="tutor-login-email" className="mb-1.5 block text-sm font-semibold text-slate-800">
          ইমেইল
        </label>
        <input
          id="tutor-login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="tutor-login-password" className="block text-sm font-semibold text-slate-800">
            পাসওয়ার্ড
          </label>
          <Link href="/auth/forgot-password" className="text-xs font-semibold text-emerald-800 hover:underline">
            পাসওয়ার্ড ভুলে গেছেন?
          </Link>
        </div>
        <PasswordInput
          id="tutor-login-password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="আপনার পাসওয়ার্ড"
        />
      </div>

      <SubmitButton />

      <p className="pt-2 text-center text-sm text-slate-600">
        এখনো অ্যাকাউন্ট নেই?{" "}
        <Link href="/auth/register" className="font-bold text-emerald-800 underline-offset-4 hover:underline">
          ফ্রি টিউটর রেজিস্ট্রেশন করুন
        </Link>
      </p>
    </form>
  );
}
