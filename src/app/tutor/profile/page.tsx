import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TutorProfileForm } from "@/app/tutor/profile/profile-form";
import { ProfilePhotoForm } from "@/app/tutor/profile/profile-photo-form";
import { requireTutor } from "@/lib/require-tutor";
import { resolvePublicProfilePhotoUrl } from "@/lib/storage/r2-client";

export const metadata: Metadata = {
  title: "টিউটর প্রোফাইল ও যোগ্যতা সম্পাদনা",
};

export const dynamic = "force-dynamic";

export default async function TutorProfilePage() {
  const tutor = await requireTutor();
  const { profile } = tutor;
  const photoUrl = resolvePublicProfilePhotoUrl(profile.profilePhotoKey);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="text-xs font-semibold text-slate-500">
          <Link href="/tutor" className="hover:text-emerald-800">ড্যাশবোর্ড</Link> / প্রোফাইল সম্পাদনা
        </p>

        <div className="mt-3 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div>
            <h1 className="text-2xl font-bold text-emerald-950">টিউটর প্রোফাইল ও যোগ্যতা</h1>
            <p className="mt-1 text-sm text-slate-600">
              অভিভাবকরা আপনার একাডেমিক ব্যাকগ্রাউন্ড, অভিজ্ঞতা ও প্রোফাইল ছবি দেখে সহজেই আস্থা পাবেন ও তুলনা করতে পারবেন।
            </p>
          </div>

          <ProfilePhotoForm currentPhotoUrl={photoUrl} fullName={profile.fullName} />

          <TutorProfileForm
            initial={{
              fullName: profile.fullName,
              institution: profile.institution,
              department: profile.department ?? "",
              academicYear: profile.academicYear ?? "",
              headline: profile.headline ?? "",
              experienceYears: profile.experienceYears,
              expectedSalaryMin: profile.expectedSalaryMin,
              teachingMode: profile.teachingMode ?? "",
              sscBackground: profile.sscBackground ?? "",
              hscBackground: profile.hscBackground ?? "",
              achievements: profile.achievements,
              bio: profile.bio ?? "",
              preferredAreas: profile.preferredAreas,
              preferredSubjects: profile.preferredSubjects,
              preferredClasses: profile.preferredClasses,
              portfolioEnabled: profile.portfolioEnabled,
            }}
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
