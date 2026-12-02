"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Save } from "lucide-react";
import { updateTutorProfile, type TutorActionState } from "@/app/tutor/actions";
import { rajshahiAreaLabels, rajshahiPrimaryAreas } from "@/lib/areas";

const initialState: TutorActionState = { status: "idle" };
const classOptions = ["১ম–৫ম শ্রেণি", "৬ষ্ঠ–৮ম শ্রেণি", "৯ম–১০ম শ্রেণি", "একাদশ–দ্বাদশ", "বিশ্ববিদ্যালয় ভর্তি"];

interface ProfileFormProps {
  initial: {
    fullName: string;
    institution: string;
    department: string;
    academicYear: string;
    bio: string;
    preferredAreas: string[];
    preferredSubjects: string[];
    preferredClasses: string[];
    portfolioEnabled: boolean;
  };
}

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-900 disabled:opacity-60 cursor-pointer"
    >
      <Save className="h-4 w-4" aria-hidden="true" />
      {pending ? "সংরক্ষণ হচ্ছে…" : "প্রোফাইল সংরক্ষণ করুন"}
    </button>
  );
}

export function TutorProfileForm({ initial }: ProfileFormProps) {
  const [state, formAction] = useActionState(updateTutorProfile, initialState);
  const [selectedAreas, setSelectedAreas] = useState<string[]>(initial.preferredAreas);
  const [selectedClasses, setSelectedClasses] = useState<string[]>(initial.preferredClasses);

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="mb-1.5 block text-sm font-semibold text-slate-800">পূর্ণ নাম *</label>
          <input id="fullName" name="fullName" required maxLength={80} defaultValue={initial.fullName} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label htmlFor="institution" className="mb-1.5 block text-sm font-semibold text-slate-800">বিশ্ববিদ্যালয় / কলেজ *</label>
          <input id="institution" name="institution" required maxLength={120} defaultValue={initial.institution} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label htmlFor="department" className="mb-1.5 block text-sm font-semibold text-slate-800">বিভাগ / বিষয়</label>
          <input id="department" name="department" maxLength={100} defaultValue={initial.department} placeholder="যেমন: CSE, গণিত, এমবিবিএস" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label htmlFor="academicYear" className="mb-1.5 block text-sm font-semibold text-slate-800">বর্ষ / সেমিস্টার / ডিগ্রি</label>
          <input id="academicYear" name="academicYear" maxLength={60} defaultValue={initial.academicYear} placeholder="যেমন: ৩য় বর্ষ / স্নাতকোত্তর" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm" />
        </div>
      </div>

      <div>
        <label htmlFor="preferredSubjectsText" className="mb-1.5 block text-sm font-semibold text-slate-800">
          যে বিষয়গুলো পড়াতে চান (কমা দিয়ে লিখুন)
        </label>
        <input
          id="preferredSubjectsText"
          name="preferredSubjectsText"
          defaultValue={initial.preferredSubjects.join(", ")}
          placeholder="যেমন: গণিত, পদার্থবিজ্ঞান, ইংরেজি"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
        />
      </div>

      <fieldset>
        <legend className="mb-2 block text-sm font-semibold text-slate-800">পছন্দের এলাকা</legend>
        <div className="flex flex-wrap gap-2">
          {rajshahiPrimaryAreas.map((area) => {
            const checked = selectedAreas.includes(area);
            return (
              <label key={area} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="preferredAreas"
                  value={area}
                  checked={checked}
                  onChange={(e) =>
                    setSelectedAreas((curr) =>
                      e.target.checked ? [...curr, area] : curr.filter((a) => a !== area),
                    )
                  }
                  className="sr-only"
                />
                <span
                  className={`inline-flex rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    checked
                      ? "border-emerald-800 bg-emerald-800 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-emerald-700"
                  }`}
                >
                  {rajshahiAreaLabels[area]}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 block text-sm font-semibold text-slate-800">পছন্দের শ্রেণি</legend>
        <div className="flex flex-wrap gap-2">
          {classOptions.map((cls) => {
            const checked = selectedClasses.includes(cls);
            return (
              <label key={cls} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="preferredClasses"
                  value={cls}
                  checked={checked}
                  onChange={(e) =>
                    setSelectedClasses((curr) =>
                      e.target.checked ? [...curr, cls] : curr.filter((c) => c !== cls),
                    )
                  }
                  className="sr-only"
                />
                <span
                  className={`inline-flex rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    checked
                      ? "border-emerald-800 bg-emerald-800 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-emerald-700"
                  }`}
                >
                  {cls}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold text-slate-800">অভিজ্ঞতা ও পরিচিতি</label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          maxLength={600}
          defaultValue={initial.bio}
          placeholder="আপনার পড়ানোর অভিজ্ঞতা ও পদ্ধতি সম্পর্কে সংক্ষেপে লিখুন (মোবাইল নম্বর লিখবেন না)।"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
        />
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 cursor-pointer">
        <input
          type="checkbox"
          name="portfolioEnabled"
          defaultChecked={initial.portfolioEnabled}
          className="mt-1 h-4 w-4 accent-emerald-800"
        />
        <span className="text-sm text-slate-700">
          <strong className="block text-slate-900">পাবলিক পোর্টফোলিও প্রদর্শন চালু রাখুন</strong>
          ভেরিফিকেশন অনুমোদিত হলে শুধুমাত্র আপনার নাম, শিক্ষাগত তথ্য, অভিজ্ঞতা ও পছন্দের এলাকা পাবলিক পোর্টফোলিওতে দেখা যাবে। আপনার ফোন নম্বর ও আইডি নথি গোপন থাকবে।
        </span>
      </label>

      <SaveButton />
    </form>
  );
}
