"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Send } from "lucide-react";
import { submitPaymentTopUp, type WalletActionState } from "@/app/tutor/wallet/actions";
import { CREDIT_PACKAGES, type CreditPackageId } from "@/lib/wallet/packages";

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
  const [selectedPackage, setSelectedPackage] = useState<CreditPackageId>("pkg_100");

  return (
    <form action={formAction} className="space-y-5">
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
        <span className="mb-2 block text-sm font-semibold text-slate-800">
          ক্রেডিট প্যাকেজ নির্বাচন করুন (সার্ভার-নির্ধারিত মূল্য) *
        </span>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CREDIT_PACKAGES.map((pkg) => {
            const active = selectedPackage === pkg.id;
            return (
              <label
                key={pkg.id}
                className={`relative flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition-all ${
                  active
                    ? "border-emerald-700 bg-emerald-50/70 ring-2 ring-emerald-700/20"
                    : "border-slate-200 bg-white hover:border-emerald-300"
                }`}
              >
                <input
                  type="radio"
                  name="packageId"
                  value={pkg.id}
                  checked={active}
                  onChange={() => setSelectedPackage(pkg.id)}
                  className="sr-only"
                />
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-slate-500">{pkg.label}</span>
                  {pkg.badge && (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                      {pkg.badge}
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <p className="text-xl font-bold text-emerald-950">{pkg.credits} ক্রেডিট</p>
                  <p className="text-sm font-semibold text-slate-700">{pkg.amountBdt} টাকা</p>
                </div>
                {active && (
                  <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-800">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" /> নির্বাচিত
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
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
          <label htmlFor="trxId" className="mb-1.5 block text-sm font-semibold text-slate-800">
            ট্রানজেকশন আইডি (TrxID) *
          </label>
          <input id="trxId" name="trxId" required minLength={6} maxLength={32} placeholder="যেমন: BJK7X92M1Q" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm uppercase" />
        </div>
      </div>

      <SubmitButton />
    </form>
  );
}
