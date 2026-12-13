"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Send } from "lucide-react";
import { applyToPublishedTuition, type ApplyActionState } from "@/app/opportunities/[id]/actions";

const initialState: ApplyActionState = { status: "idle" };

function ApplyButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60 sm:w-auto cursor-pointer"
    >
      <Send className="h-4 w-4" aria-hidden="true" />
      {pending ? "আবেদন পাঠানো হচ্ছে…" : "নিশ্চিত করে আবেদন করুন"}
    </button>
  );
}

export function ApplyTuitionForm({
  guardianRequestId,
  creditCost,
}: {
  guardianRequestId: string;
  creditCost: number;
}) {
  const [state, formAction] = useActionState(applyToPublishedTuition, initialState);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
        {state.message}
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 sm:p-5">
      <input type="hidden" name="guardianRequestId" value={guardianRequestId} />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-emerald-950">টিউশনে আবেদন করুন</h2>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-900 shadow-2xs">
          {creditCost > 0 ? `প্রয়োজনীয় ক্রেডিট: ${creditCost}` : "ফ্রি আবেদন (০ ক্রেডিট)"}
        </span>
      </div>

      {state.status === "error" && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="coverNote" className="mb-1.5 block text-xs font-semibold text-slate-700">
          সংক্ষিপ্ত বার্তা (ঐচ্ছিক)
        </label>
        <textarea
          id="coverNote"
          name="coverNote"
          lang="bn"
          rows={3}
          maxLength={500}
          placeholder="পড়ানোর অভিজ্ঞতা বা কেন আপনি উপযুক্ত তা সংক্ষেপে লিখুন…"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base sm:text-sm"
        />
      </div>

      <ApplyButton />
    </form>
  );
}
