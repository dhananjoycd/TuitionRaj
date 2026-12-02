"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { UploadCloud } from "lucide-react";
import { submitTutorVerification, type TutorActionState } from "@/app/tutor/actions";

const initialState: TutorActionState = { status: "idle" };

function UploadButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60 cursor-pointer"
    >
      <UploadCloud className="h-4 w-4" aria-hidden="true" />
      {pending ? "আপলোড হচ্ছে…" : "ভেরিফিকেশনের জন্য জমা দিন"}
    </button>
  );
}

export function TutorVerificationForm() {
  const [state, formAction] = useActionState(submitTutorVerification, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.status === "error" && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {state.message}
        </div>
      )}
      {state.status === "success" && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="documentType" className="mb-1.5 block text-sm font-semibold text-slate-800">
          নথির ধরন *
        </label>
        <select
          id="documentType"
          name="documentType"
          required
          defaultValue="STUDENT_ID"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
        >
          <option value="STUDENT_ID">বিশ্ববিদ্যালয় / কলেজের স্টুডেন্ট আইডি কার্ড</option>
          <option value="NID">জাতীয় পরিচয়পত্র (NID)</option>
        </select>
      </div>

      <div>
        <label htmlFor="documentFile" className="mb-1.5 block text-sm font-semibold text-slate-800">
          স্পষ্ট ছবি বা PDF ফাইল (সর্বোচ্চ ৫ মেগাবাইট) *
        </label>
        <input
          id="documentFile"
          name="documentFile"
          type="file"
          required
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-emerald-900"
        />
        <p className="mt-1.5 text-xs text-slate-500">
          JPG, PNG, WEBP বা PDF ফরম্যাট সমর্থিত। ফাইলটি প্রাইভেট স্টোরেজে সুরক্ষিত থাকে এবং কখনোই পাবলিক পোর্টফোলিওতে দেখানো হয় না।
        </p>
      </div>

      <UploadButton />
    </form>
  );
}
