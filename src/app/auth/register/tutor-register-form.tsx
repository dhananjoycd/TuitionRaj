"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { UserPlus } from "lucide-react";
import { registerTutor, type TutorAuthActionState } from "@/app/auth/actions";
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
      <UserPlus className="h-4 w-4" aria-hidden="true" />
      {pending ? "অ্যাকাউন্ট তৈরি হচ্ছে…" : "টিউটর অ্যাকাউন্ট তৈরি করুন"}
    </button>
  );
}

export function TutorRegisterForm() {
  const [state, formAction] = useActionState(registerTutor, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          <p>{state.error}</p>
          {state.fieldErrors && (
            <ul className="mt-1 list-disc pl-5 text-xs">
              {Object.values(state.fieldErrors)
                .flat()
                .map((err, i) => (
                  <li key={`${err}-${i}`}>{err}</li>
                ))}
            </ul>
          )}
        </div>
      )}

      <div>
        <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold text-slate-800">
          পূর্ণ নাম *
        </label>
        <input
          id="fullName"
          name="fullName"
          required
          maxLength={80}
          autoComplete="name"
          placeholder="আপনার পূর্ণ নাম"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-slate-800">
          পোর্টফোলিও ইউজারনেম *
        </label>
        <div className="flex items-center rounded-xl border border-slate-300 bg-white focus-within:border-emerald-700">
          <input
            id="username"
            name="username"
            required
            minLength={3}
            maxLength={24}
            pattern="[a-z0-9-]+"
            placeholder="rahim-ruet"
            className="min-w-0 flex-1 rounded-l-xl bg-transparent px-3.5 py-2.5 text-base text-slate-900 focus:outline-none sm:text-sm"
          />
          <span className="shrink-0 border-l border-slate-200 bg-slate-50 px-2.5 py-2.5 font-mono text-[11px] text-slate-600 sm:px-3 sm:text-xs">
            .tuitionraj.com
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">শুধুমাত্র ইংরেজি ছোট হাতের অক্ষর, সংখ্যা ও হাইফেন (-)</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-slate-800">
            মোবাইল নম্বর *
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            maxLength={24}
            placeholder="01XXXXXXXXX"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="institution" className="mb-1.5 block text-sm font-semibold text-slate-800">
            বিশ্ববিদ্যালয় / কলেজ *
          </label>
          <input
            id="institution"
            name="institution"
            required
            maxLength={120}
            placeholder="RU / RUET / RMC / কলেজ"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-800">
          ইমেইল *
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-slate-800">
          পাসওয়ার্ড *
        </label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={128}
          placeholder="কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড"
        />
      </div>

      <SubmitButton />

      <p className="pt-2 text-center text-sm text-slate-600">
        ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
        <Link href="/auth/sign-in" className="font-bold text-emerald-800 underline-offset-4 hover:underline">
          লগইন করুন
        </Link>
      </p>
    </form>
  );
}
