"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  BookOpen,
  Briefcase,
  Check,
  GitCompareArrows,
  GraduationCap,
  MapPin,
  Plus,
} from "lucide-react";
import type { PublicTutorDto } from "@/lib/tutors/public-tutors";

export function TutorDirectoryGrid({ tutors }: { tutors: PublicTutorDto[] }) {
  const [selectedUsernames, setSelectedUsernames] = useState<string[]>([]);

  function toggleSelect(username: string) {
    setSelectedUsernames((prev) => {
      if (prev.includes(username)) {
        return prev.filter((item) => item !== username);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), username];
      }
      return [...prev, username];
    });
  }

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tutors.map((tutor) => {
          const isSelected = selectedUsernames.includes(tutor.username);
          return (
            <article
              key={tutor.username}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-2xs transition-all ${
                isSelected ? "border-emerald-700 ring-2 ring-emerald-700/20" : "border-slate-200 hover:shadow-md"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {tutor.profilePhotoUrl ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={tutor.profilePhotoUrl}
                        alt={tutor.fullName}
                        className="h-12 w-12 shrink-0 rounded-xl border border-emerald-200 object-cover"
                      />
                    ) : (
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                        <GraduationCap className="h-6 w-6" aria-hidden="true" />
                      </div>
                    )}
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        ID + সেলফি ভেরিফাইড
                      </span>
                      <h2 className="mt-1 text-base font-bold text-slate-900">{tutor.fullName}</h2>
                    </div>
                  </div>
                </div>

                {tutor.headline && (
                  <p className="mt-2.5 text-xs font-semibold text-emerald-900">{tutor.headline}</p>
                )}

                <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-start gap-1.5">
                    <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                    <dd className="font-medium text-slate-800">
                      {tutor.institution}
                      {tutor.department ? ` · ${tutor.department}` : ""}
                    </dd>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Briefcase className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                    <dd>
                      অভিজ্ঞতা: {tutor.experienceYears > 0 ? `${tutor.experienceYears} বছর` : "নতুন"}
                      {tutor.expectedSalaryMin ? ` · ${tutor.expectedSalaryMin} টাকা+` : ""}
                    </dd>
                  </div>
                  {tutor.preferredAreaLabels.length > 0 && (
                    <div className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <dd>{tutor.preferredAreaLabels.slice(0, 4).join(", ")}</dd>
                    </div>
                  )}
                  {tutor.preferredSubjects.length > 0 && (
                    <div className="flex items-start gap-1.5">
                      <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                      <dd>{tutor.preferredSubjects.slice(0, 4).join(", ")}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                <Link
                  href={`/${tutor.username}`}
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-emerald-800 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                >
                  যোগ্যতা ও প্রোফাইল
                </Link>
                <button
                  type="button"
                  onClick={() => toggleSelect(tutor.username)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                      : "border-slate-300 bg-white text-slate-700 hover:border-emerald-700"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      নির্বাচিত
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      তুলনা
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {selectedUsernames.length > 0 && (
        <div className="fixed bottom-4 left-1/2 z-30 flex w-[min(92vw,540px)] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-950 px-4 py-3 text-white shadow-xl">
          <div className="text-xs sm:text-sm">
            <strong>{selectedUsernames.length} জন টিউটর</strong> তুলনার জন্য নির্বাচিত (সর্বোচ্চ ৩ জন)
          </div>
          <Link
            href={`/tutors/compare?u=${encodeURIComponent(selectedUsernames.join(","))}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-emerald-950 hover:bg-emerald-50"
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
            তুলনা দেখুন
          </Link>
        </div>
      )}
    </>
  );
}
