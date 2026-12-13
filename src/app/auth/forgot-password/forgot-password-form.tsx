"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { requestTutorPasswordReset, type RecoveryActionState } from "@/app/auth/forgot-password/actions";

const initialState: RecoveryActionState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60 cursor-pointer"
    >
      <KeyRound className="h-4 w-4" aria-hidden="true" />
      {pending ? "প্রস্তুত হচ্ছে…" : "পাসওয়ার্ড রিসেট লিংক পাঠান"}
    </button>
  );
}

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(requestTutorPasswordReset, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {state.message}
        </div>
      )}
      {state.status === "success" && (
        <div role="status" className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <p>{state.message}</p>
          {state.devResetPath && (
            <p className="text-xs">
              লোকাল ডেভেলপমেন্ট প্রিভিউ:{" "}
              <Link href={state.devResetPath} className="font-bold underline">
                রিসেট পেজ খুলুন →
              </Link>
            </p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="recovery-email" className="mb-1.5 block text-sm font-semibold text-slate-800">
          নিবন্ধিত ইমেইল
        </label>
        <input
          id="recovery-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
        />
      </div>

      <SubmitButton />

      <p className="text-center text-xs text-slate-600">
        <Link href="/auth/sign-in" className="font-bold text-emerald-800 hover:underline">
          লগইন পাতায় ফিরুন
        </Link>
      </p>
    </form>
  );
}
