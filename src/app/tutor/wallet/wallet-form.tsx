"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Send } from "lucide-react";
import { submitPaymentTopUp, type WalletActionState } from "@/app/tutor/wallet/actions";

const initialState: WalletActionState = { status: "idle" };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60 sm:w-auto cursor-pointer"
    >
      <Send className="h-4 w-4" aria-hidden="true" />
      {pending ? "জমা হচ্ছে…" : "পেমেন্ট তথ্য জমা দিন"}
    </button>
  );
}

export function WalletTopUpForm() {
  const [state, formAction] = useActionState(submitPaymentTopUp, initialState);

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="channel" className="mb-1.5 block text-sm font-semibold text-slate-800">
            পেমেন্ট মাধ্যম *
          </label>
          <select id="channel" name="channel" required className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
            <option value="BKASH">bKash</option>
            <option value="NAGAD">Nagad</option>
          </select>
        </div>

        <div>
          <label htmlFor="senderPhone" className="mb-1.5 block text-sm font-semibold text-slate-800">
            প্রেরকের মোবাইল নম্বর *
          </label>
          <input id="senderPhone" name="senderPhone" type="tel" required maxLength={24} placeholder="01XXXXXXXXX" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm" />
        </div>

        <div>
          <label htmlFor="amountBdt" className="mb-1.5 block text-sm font-semibold text-slate-800">
            প্রেরিত টাকা (BDT) *
          </label>
          <input id="amountBdt" name="amountBdt" type="number" min={10} max={100000} required placeholder="যেমন: 200" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm" />
        </div>

        <div>
          <label htmlFor="creditsRequested" className="mb-1.5 block text-sm font-semibold text-slate-800">
            দাবিকৃত ক্রেডিট সংখ্যা *
          </label>
          <input id="creditsRequested" name="creditsRequested" type="number" min={1} max={10000} required placeholder="যেমন: 20" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm" />
        </div>
      </div>

      <div>
        <label htmlFor="trxId" className="mb-1.5 block text-sm font-semibold text-slate-800">
          ট্রানজেকশন আইডি (TrxID) *
        </label>
        <input id="trxId" name="trxId" required minLength={6} maxLength={32} placeholder="যেমন: BJK7X92M1Q" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase" />
      </div>

      <SubmitButton />
    </form>
  );
}
