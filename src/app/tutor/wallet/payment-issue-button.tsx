"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle } from "lucide-react";
import { submitPaymentIssueReport, type WalletActionState } from "@/app/tutor/wallet/actions";

const initialState: WalletActionState = { status: "idle" };

function ReportSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-amber-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-900 disabled:opacity-60 cursor-pointer"
    >
      {pending ? "পাঠানো হচ্ছে…" : "রিপোর্ট পাঠান"}
    </button>
  );
}

export function PaymentIssueButton({
  submissionId,
  existingIssueNote,
}: {
  submissionId: string;
  existingIssueNote: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useActionState(submitPaymentIssueReport, initialState);

  return (
    <div className="mt-2">
      {existingIssueNote && (
        <p className="mb-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900">
          আপনার পাঠানো সমস্যা: {existingIssueNote}
        </p>
      )}

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50/70 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
        >
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          পেমেন্ট সমস্যা জানান
        </button>
      ) : (
        <form action={formAction} className="mt-2 space-y-2 rounded-xl border border-amber-200 bg-amber-50/50 p-3">
          <input type="hidden" name="submissionId" value={submissionId} />
          {state.status === "error" && (
            <p role="alert" className="text-xs font-medium text-rose-700">{state.message}</p>
          )}
          {state.status === "success" && (
            <p role="status" className="text-xs font-medium text-emerald-800">{state.message}</p>
          )}
          <textarea
            name="issueNote"
            required
            minLength={5}
            maxLength={300}
            rows={2}
            placeholder="যেমন: ভুল TrxID দিয়েছিলাম, সঠিক নম্বর 017... অথবা ২৪ ঘণ্টার বেশি অপেক্ষায় আছে"
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900"
          />
          <div className="flex items-center gap-2">
            <ReportSubmitButton />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
