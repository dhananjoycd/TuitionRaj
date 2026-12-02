import type { Metadata } from "next";
import Link from "next/link";
import { withdrawTutorApplication } from "@/app/tutor/applications/actions";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";
import { requireTutor } from "@/lib/require-tutor";

export const metadata: Metadata = {
  title: "আমার টিউশন আবেদন",
};

export const dynamic = "force-dynamic";

export default async function TutorApplicationsPage() {
  const tutor = await requireTutor();
  const prisma = getPrisma();

  const applications = await prisma.tuitionApplication.findMany({
    where: { tutorUserId: tutor.id },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      status: true,
      creditsReserved: true,
      coverNote: true,
      createdAt: true,
      guardianRequest: {
        select: {
          id: true,
          referenceCode: true,
          area: true,
          classLevel: true,
          subjects: true,
          budgetRange: true,
        },
      },
    },
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold text-slate-500">
          <Link href="/tutor" className="hover:text-emerald-800">ড্যাশবোর্ড</Link> / আমার আবেদন
        </p>
        <h1 className="mt-2 text-2xl font-bold text-emerald-950">আমার টিউশন আবেদনসমূহ</h1>

        {applications.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm text-slate-600">আপনি এখনো কোনো টিউশনে আবেদন করেননি।</p>
            <Link href="/opportunities" className="mt-4 inline-flex rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-900">
              লাইভ টিউশন দেখুন
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {applications.map((app) => (
              <article key={app.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                      {app.status}
                    </span>
                    <h2 className="mt-2 text-lg font-bold text-slate-900">
                      {app.guardianRequest.classLevel} · {getAreaLabel(app.guardianRequest.area)}
                    </h2>
                    <p className="text-xs text-slate-500">
                      কোড: {app.guardianRequest.referenceCode} · বিষয়: {app.guardianRequest.subjects.join(", ")}
                    </p>
                  </div>
                  <div className="text-right text-xs text-slate-600">
                    <p>{app.guardianRequest.budgetRange || "আলোচনা সাপেক্ষে"}</p>
                    {app.creditsReserved > 0 && <p className="mt-0.5">সংরক্ষিত ক্রেডিট: {app.creditsReserved}</p>}
                  </div>
                </div>

                {app.coverNote && <p className="mt-3 text-sm text-slate-700">{app.coverNote}</p>}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Link href={`/opportunities/${app.guardianRequest.id}`} className="text-xs font-bold text-emerald-800 hover:underline">
                    টিউশনের বিবরণ দেখুন
                  </Link>
                  {app.status === "APPLIED" && (
                    <form action={withdrawTutorApplication}>
                      <input type="hidden" name="applicationId" value={app.id} />
                      <button type="submit" className="rounded-xl border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer">
                        আবেদন প্রত্যাহার করুন
                      </button>
                    </form>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
