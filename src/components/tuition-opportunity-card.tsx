import Link from "next/link";
import { Banknote, BookOpen, CalendarDays, Hash, Lock, MapPin } from "lucide-react";
import type { PublicTuitionDto } from "@/lib/tuitions/public-tuitions";

export function TuitionOpportunityCard({ tuition }: { tuition: PublicTuitionDto }) {
  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md sm:p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {tuition.areaLabel}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-slate-700 tabular-nums">
            <Hash className="h-3 w-3 text-emerald-700" aria-hidden="true" />
            {tuition.referenceCode}
          </span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-slate-900">
          {tuition.classLevel}
          {tuition.curriculum ? ` · ${tuition.curriculum}` : ""}
        </h3>

        <dl className="mt-4 space-y-2.5 text-sm text-slate-700">
          <div className="flex items-start gap-2.5">
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <dt className="sr-only">বিষয়</dt>
              <dd className="font-medium text-slate-800">{tuition.subjects.join(", ")}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <dt className="sr-only">সম্মানী</dt>
              <dd className="font-semibold text-emerald-900">
                {tuition.budgetRange || "সম্মানী আলোচনা সাপেক্ষে"}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <dt className="sr-only">দিন ও সময়</dt>
              <dd className="text-slate-600">
                {tuition.scheduleDays.join(", ")}
                {tuition.scheduleDetails ? ` (${tuition.scheduleDetails})` : ""}
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          অভিভাবকের ফোন নম্বর সুরক্ষিত
        </span>

        <Link
          href={`/opportunities/${tuition.id}`}
          className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-emerald-900 sm:w-auto sm:py-2"
        >
          বিস্তারিত ও আবেদন
        </Link>
      </div>
    </article>
  );
}
