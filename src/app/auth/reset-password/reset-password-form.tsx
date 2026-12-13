"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { completeTutorPasswordReset, type RecoveryActionState } from "@/app/auth/forgot-password/actions";
import { PasswordInput } from "@/components/password-input";

const initialState: RecoveryActionState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60 cursor-pointer"
    >
      {pending ? "সংরক্ষণ হচ্ছে…" : "নতুন পাসওয়ার্ড সেট করুন"}
    </button>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState(completeTutorPasswordReset, initialState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{state.message}</span>
        </div>
        <Link
          href="/auth/sign-in"
          className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900"
        >
          টিউটর লগইনে যান
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.status === "error" && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-slate-800">
          নতুন পাসওয়ার্ড *
        </label>
        <PasswordInput
          id="new-password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="কমপক্ষে ৮ অক্ষর"
        />
      </div>

      <div>
        <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-slate-800">
          পাসওয়ার্ড নিশ্চিত করুন *
        </label>
        <PasswordInput
          id="confirm-password"
          name="confirmPassword"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="আবার পাসওয়ার্ড দিন"
        />
      </div>

      <SubmitButton />
    </form>
  );
}
