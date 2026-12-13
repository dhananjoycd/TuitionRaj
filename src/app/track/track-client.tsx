"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { CheckCircle2, Hash, LifeBuoy, Search, ShieldCheck, XCircle } from "lucide-react";
import {
  cancelTrackedRequest,
  lookupTrackedRequest,
  requestTrackedEdit,
  type TrackActionState,
} from "@/app/track/actions";
import { CopyCodeButton } from "@/components/copy-code-button";
import { publicSupportLinks } from "@/lib/public-links";
import { guardianRequestStatusLabels } from "@/lib/status-labels";

const initialState: TrackActionState = { status: "idle" };

function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60 sm:w-auto cursor-pointer"
    >
      <Search className="h-4 w-4" aria-hidden="true" />
      {pending ? "খোঁজা হচ্ছে…" : "অবস্থা দেখুন"}
    </button>
  );
}

export function TrackRequestClient({ initialCode = "" }: { initialCode?: string }) {
  const [state, lookupAction] = useActionState(lookupTrackedRequest, initialState);
  const [editState, editAction, editPending] = useActionState(requestTrackedEdit, state);
  const [cancelState, cancelAction, cancelPending] = useActionState(cancelTrackedRequest, state);

  const activeState =
    cancelState.request || cancelState.status === "error"
      ? cancelState
      : editState.request || editState.status === "error"
        ? editState
        : state;

  const tracked = activeState.request;
  const activeCode = activeState.referenceCode ?? initialCode;
  const activeLast4 = activeState.phoneLast4 ?? "";

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          লগইন ছাড়াই নিরাপদ অনুরোধ ট্র্যাকিং
        </span>
        <h1 className="mt-3 text-2xl font-bold text-emerald-950 sm:text-3xl">
          আপনার টিউশন অনুরোধের লাইভ অবস্থা দেখুন
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          জমা দেওয়ার সময় পাওয়া ট্র্যাকিং কোড এবং আপনার মোবাইল নম্বরের শেষ ৪টি সংখ্যা দিন।
        </p>

        <form action={lookupAction} className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="referenceCode" className="mb-1.5 block text-sm font-semibold text-slate-800">
              টিউশন / ট্র্যাকিং কোড *
            </label>
            <input
              id="referenceCode"
              name="referenceCode"
              required
              defaultValue={activeCode}
              placeholder="যেমন: TR-482915 বা 482915"
              autoCapitalize="characters"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base uppercase tabular-nums focus:border-emerald-700 focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="phoneLast4" className="mb-1.5 block text-sm font-semibold text-slate-800">
              মোবাইল নম্বরের শেষ ৪ সংখ্যা *
            </label>
            <input
              id="phoneLast4"
              name="phoneLast4"
              required
              inputMode="numeric"
              maxLength={4}
              minLength={4}
              defaultValue={activeLast4}
              placeholder="যেমন: 5678"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-base focus:border-emerald-700 focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex items-end">
            <SearchButton />
          </div>
        </form>

        {activeState.status === "error" && (
          <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
            {activeState.message}
          </div>
        )}
        {(activeState.status === "updated" || activeState.status === "cancelled") && activeState.message && (
          <div role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {activeState.message}
          </div>
        )}
      </section>

      {tracked && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-8">
          {(() => {
            const statusMeta = guardianRequestStatusLabels[tracked.status];
            const canModify = tracked.status !== "CLOSED" && tracked.status !== "REJECTED";
            return (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${statusMeta.tone}`}>
                      {statusMeta.label}
                    </span>
                    <h2 className="mt-2 text-xl font-bold text-slate-900">
                      {tracked.classLevel} · {tracked.areaLabel}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-700 tabular-nums">
                        <Hash className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                        টিউশন কোড: {tracked.referenceCode}
                      </span>
                      <CopyCodeButton code={tracked.referenceCode} label="কপি" compact />
                    </div>
                  </div>
                  <div className="text-left text-xs text-slate-500 sm:text-right">
                    <p>আবেদনকারী টিউটর: {tracked.applicationCount} জন</p>
                    {tracked.hasSelectedTutor && (
                      <p className="mt-1 font-bold text-emerald-800">টিউটর নির্বাচিত হয়েছে</p>
                    )}
                  </div>
                </div>

                <div className={`rounded-xl border px-4 py-3 text-sm ${statusMeta.tone}`}>
                  {statusMeta.description}
                </div>

                {tracked.moderationNote && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
                    <strong>অ্যাডমিনের বার্তা:</strong> {tracked.moderationNote}
                  </div>
                )}

                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">বিষয়সমূহ</dt>
                    <dd className="font-semibold text-slate-900">{tracked.subjects.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">সুবিধার দিন</dt>
                    <dd className="font-medium text-slate-800">{tracked.scheduleDays.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">সম্মানী বাজেট</dt>
                    <dd className="font-medium text-slate-800">{tracked.budgetRange || "আলোচনা সাপেক্ষে"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">সর্বশেষ আপডেট</dt>
                    <dd className="font-medium text-slate-800">
                      {new Date(tracked.updatedAtIso).toLocaleString("bn-BD", {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: "Asia/Dhaka",
                      })}
                    </dd>
                  </div>
                </dl>

                {tracked.guardianEditNote && (
                  <p className="rounded-xl bg-slate-100 px-4 py-2.5 text-xs text-slate-700">
                    <strong>আপনার পাঠানো সর্বশেষ সংশোধন নোট:</strong> {tracked.guardianEditNote}
                  </p>
                )}

                {canModify && (
                  <div className="grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                    <form action={editAction} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                      <input type="hidden" name="referenceCode" value={activeCode} />
                      <input type="hidden" name="phoneLast4" value={activeLast4} />
                      <h3 className="text-sm font-bold text-slate-900">তথ্য সংশোধন বা বাড়তি নোট পাঠান</h3>
                      <textarea
                        name="editNote"
                        lang="bn"
                        required
                        minLength={5}
                        maxLength={500}
                        rows={2}
                        placeholder="যেমন: সময় বিকেল ৫টার বদলে সন্ধ্যা ৬টা হলে ভালো হয়"
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 sm:text-xs"
                      />
                      <button
                        type="submit"
                        disabled={editPending}
                        className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900 disabled:opacity-60 cursor-pointer"
                      >
                        {editPending ? "পাঠানো হচ্ছে…" : "সংশোধন নোট পাঠান"}
                      </button>
                    </form>

                    <form action={cancelAction} className="flex flex-col justify-between space-y-3 rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                      <div>
                        <h3 className="text-sm font-bold text-rose-950">টিউশন অনুরোধ বাতিল করুন</h3>
                        <p className="mt-1 text-xs text-rose-900/80">
                          টিউটর প্রয়োজন না থাকলে অনুরোধটি বন্ধ করতে পারেন। এতে টিউটরদের সংরক্ষিত ক্রেডিট স্বয়ংক্রিয়ভাবে ফেরত যাবে।
                        </p>
                      </div>
                      <button
                        type="submit"
                        disabled={cancelPending}
                        className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60 cursor-pointer"
                      >
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                        {cancelPending ? "বাতিল হচ্ছে…" : "অনুরোধ বাতিল করুন"}
                      </button>
                    </form>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <LifeBuoy className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    জরুরি সহায়তার জন্য সাপোর্টে কথা বলুন:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {publicSupportLinks.whatsappUrl && (
                      <a
                        href={publicSupportLinks.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-emerald-100 px-3 py-1.5 font-bold text-emerald-900 hover:bg-emerald-200"
                      >
                        WhatsApp সাপোর্ট
                      </a>
                    )}
                    <Link
                      href="/tuition/request"
                      className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50"
                    >
                      নতুন অনুরোধ পাঠান
                    </Link>
                  </div>
                </div>
              </div>
            );
          })()}
        </section>
      )}
    </div>
  );
}
