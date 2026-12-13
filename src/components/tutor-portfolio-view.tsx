import Link from "next/link";
import {
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Camera,
  CheckCircle2,
  GitCompareArrows,
  GraduationCap,
  MapPin,
  MessageSquareQuote,
  ShieldCheck,
  Star,
} from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { PublicTutorDto } from "@/lib/tutors/public-tutors";

export function TutorPortfolioView({ profile }: { profile: PublicTutorDto }) {
  const demoRequestHref = `/tuition/request?tutor=${encodeURIComponent(profile.username)}`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
          <div>
            <Link href="/" className="hover:text-emerald-800">হোম</Link> /{" "}
            <Link href="/tutors" className="hover:text-emerald-800">ভেরিফাইড টিউটর</Link> /{" "}
            <span className="text-slate-700">{profile.fullName}</span>
          </div>
          <Link
            href={`/tutors/compare?u=${encodeURIComponent(profile.username)}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-emerald-900 hover:bg-emerald-50"
          >
            <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
            অন্য টিউটরের সাথে তুলনা করুন
          </Link>
        </div>

        <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-4 text-white sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-col items-start gap-4 min-[420px]:flex-row min-[420px]:items-center">
                {profile.profilePhotoUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={profile.profilePhotoUrl}
                    alt={profile.fullName}
                    className="h-20 w-20 shrink-0 rounded-2xl border-2 border-emerald-300/80 object-cover shadow-md sm:h-24 sm:w-24"
                  />
                ) : (
                  <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border border-emerald-400/40 bg-white/10 text-emerald-100 sm:h-24 sm:w-24">
                    <GraduationCap className="h-10 w-10" aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-100">
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                      ভেরিফাইড টিউটর
                    </span>
                    <span className="inline-flex items-center gap-1 break-all rounded-full bg-white/10 px-2.5 py-1 font-mono text-[11px] text-emerald-100">
                      tuitionraj.com/{profile.username}
                    </span>
                  </div>

                  <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{profile.fullName}</h1>
                  {profile.headline && (
                    <p className="mt-1 text-sm font-medium text-emerald-100/95">{profile.headline}</p>
                  )}
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-200 sm:text-sm">
                    <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {profile.institution}
                    {profile.department ? ` · ${profile.department}` : ""}
                    {profile.academicYear ? ` (${profile.academicYear})` : ""}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <Link
                  href={demoRequestHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-950 shadow-sm hover:bg-emerald-50 sm:w-auto"
                >
                  <CalendarCheck className="h-4 w-4 text-emerald-800" aria-hidden="true" />
                  ডেমো ক্লাসের অনুরোধ করুন
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-3 border-b border-slate-100 bg-emerald-50/50 p-4 sm:grid-cols-3 sm:px-8">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-950">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>আইডি কার্ড যাচাইকৃত</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-950">
              <Camera className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>লাইভ ক্যামেরা সেলফি মিলানো হয়েছে</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-950">
              <Briefcase className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
              <span>
                অভিজ্ঞতা: {profile.experienceYears > 0 ? `${profile.experienceYears} বছর` : "নতুন / অভিজ্ঞ"}
              </span>
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <GraduationCap className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  শিক্ষাগত যোগ্যতা
                </h2>
                <dl className="mt-3 space-y-2 text-xs sm:text-sm">
                  <div>
                    <dt className="text-slate-500">বর্তমান প্রতিষ্ঠান</dt>
                    <dd className="font-semibold text-slate-900">
                      {profile.institution}
                      {profile.department ? ` — ${profile.department}` : ""}
                    </dd>
                  </div>
                  {profile.hscBackground && (
                    <div>
                      <dt className="text-slate-500">এইচএসসি (HSC)</dt>
                      <dd className="font-medium text-slate-800">{profile.hscBackground}</dd>
                    </div>
                  )}
                  {profile.sscBackground && (
                    <div>
                      <dt className="text-slate-500">এসএসসি (SSC)</dt>
                      <dd className="font-medium text-slate-800">{profile.sscBackground}</dd>
                    </div>
                  )}
                </dl>
              </section>

              <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <BookOpen className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  টিউশন পছন্দ ও সম্মানী
                </h2>
                <dl className="mt-3 space-y-2 text-xs sm:text-sm">
                  <div>
                    <dt className="text-slate-500">পড়ানোর বিষয়</dt>
                    <dd className="font-semibold text-slate-900">
                      {profile.preferredSubjects.join(", ") || "আলোচনা সাপেক্ষে"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">শ্রেণি</dt>
                    <dd className="font-medium text-slate-800">
                      {profile.preferredClasses.join(", ") || "আলোচনা সাপেক্ষে"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-4 pt-1">
                    <div>
                      <dt className="text-slate-500">মাধ্যম</dt>
                      <dd className="font-medium text-slate-800">{profile.teachingMode || "হোম টিউশন"}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-500">সম্ভাব্য সম্মানী</dt>
                      <dd className="font-bold text-emerald-900">
                        {profile.expectedSalaryMin ? `${profile.expectedSalaryMin} টাকা+` : "আলোচনা সাপেক্ষে"}
                      </dd>
                    </div>
                  </div>
                </dl>
              </section>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <MapPin className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                রাজশাহীর যেসব এলাকায় পড়ান
              </h2>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {profile.preferredAreaLabels.length > 0 ? (
                  profile.preferredAreaLabels.map((label) => (
                    <span
                      key={label}
                      className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900"
                    >
                      {label}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-600">রাজশাহী শহর</span>
                )}
              </div>
            </section>

            {profile.achievements.length > 0 && (
              <section>
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <Award className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  অর্জন ও দক্ষতার প্রমাণ
                </h2>
                <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                  {profile.achievements.map((achievement) => (
                    <li
                      key={achievement}
                      className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800 sm:text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                      <span>{achievement}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {profile.bio && (
              <section>
                <h2 className="text-sm font-bold text-slate-500">পড়ানোর পদ্ধতি ও পরিচিতি</h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base">
                  {profile.bio}
                </p>
              </section>
            )}

            <section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                  <MessageSquareQuote className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  অভিভাবকদের রিভিউ ও মতামত
                </h2>
                {profile.averageRating !== null && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                    {profile.averageRating} / 5 ({profile.reviews.length}টি রিভিউ)
                  </span>
                )}
              </div>

              {profile.reviews.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-600 sm:text-sm">
                  এই ভেরিফাইড টিউটরের জন্য এখনো কোনো যাচাইকৃত রিভিউ প্রকাশিত হয়নি। ডেমো ক্লাস নিয়ে শুরু করতে পারেন।
                </p>
              ) : (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {profile.reviews.map((review) => (
                    <li key={review.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-slate-900">{review.reviewerName}</strong>
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                          {review.rating}/5
                        </span>
                      </div>
                      <p className="mt-1.5 text-slate-700">{review.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="flex flex-col items-center justify-between gap-4 rounded-2xl bg-emerald-950 p-5 text-white sm:flex-row">
              <div>
                <h2 className="text-base font-bold">এই টিউটরের ডেমো ক্লাস নিতে চান?</h2>
                <p className="mt-0.5 text-xs text-emerald-100/90">
                  অনুরোধ পাঠালে আমাদের প্রতিনিধি অভিভাবকের সাথে কথা বলে সরাসরি ডেমো ক্লাসের ব্যবস্থা করবেন।
                </p>
              </div>
              <Link
                href={demoRequestHref}
                className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-50 sm:w-auto"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                Request Demo Class / ডেমো অনুরোধ
              </Link>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
