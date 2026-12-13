import Link from "next/link";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BriefcaseBusiness,
  Globe,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { HowItWorksTabs } from "@/components/how-it-works-tabs";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TuitionOpportunityCard } from "@/components/tuition-opportunity-card";
import { VoiceRequestBox } from "@/components/voice-request-box";
import { rajshahiAreaLabels, rajshahiPrimaryAreas } from "@/lib/areas";
import { getPublishedTuitions } from "@/lib/tuitions/public-tuitions";

export const dynamic = "force-dynamic";

const trustBadges = [
  {
    title: "১০০% ফ্রি গার্ডিয়ান সেবা",
    subtitle: "অভিভাবকদের জন্য কোনো ফি বা চার্জ নেই",
    icon: WalletCards,
  },
  {
    title: "RU/RUET/RMC ভেরিফাইড আইডি",
    subtitle: "বিশ্ববিদ্যালয় ও কলেজ আইডি যাচাইকৃত টিউটর",
    icon: ShieldCheck,
  },
  {
    title: "ফ্রি রিপ্লেসমেন্ট গ্যারান্টি",
    subtitle: "পছন্দ না হলে দ্রুত নতুন টিউটর সহায়তা",
    icon: RefreshCw,
  },
  {
    title: "এলাকাভিত্তিক ম্যাচিং",
    subtitle: "রাজশাহীর নিজ এলাকার কাছাকাছি টিউটর",
    icon: MapPin,
  },
] as const;

export default async function HomePage() {
  const { items: latestTuitions } = await getPublishedTuitions({ limit: 4 });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ১. Sticky Navbar */}
      <SiteHeader />

      <main>
        {/* ২. Hero Section & Bengali Voice Box */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-emerald-50/70 via-white to-slate-50 pt-8 pb-12 sm:pt-14 sm:pb-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-emerald-200/25 blur-3xl sm:h-96 sm:w-96"
          />

          <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-bold text-emerald-800 shadow-2xs sm:text-sm">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              রাজশাহী শহরের বিশ্বস্ত হোম টিউশন প্ল্যাটফর্ম
            </span>

            <h1 className="mt-4 text-[28px] leading-[1.28] font-bold tracking-tight text-emerald-950 sm:text-4xl lg:text-[46px] lg:leading-[1.2]">
              রাজশাহীতে আপনার সন্তানের জন্য শতভাগ ভেরিফাইড ও নিরাপদ হোম টিউটর খুঁজুন
            </h1>

            <p className="mx-auto mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
              কোনো অ্যাকাউন্ট ছাড়াই বাংলায় লিখে বা মুখে বলে টিউশনের চাহিদা জানান। আমাদের টিম যাচাই করে আপনার সাথে সরাসরি যোগাযোগ করবে।
            </p>

            <div className="text-left">
              <VoiceRequestBox />
            </div>

            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/opportunities"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-800/20 bg-white px-6 py-3 text-sm font-bold text-emerald-900 shadow-xs transition-colors hover:border-emerald-700 hover:bg-emerald-50 sm:w-auto sm:text-base"
              >
                <Search className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                টিউশন খুঁজুন
              </Link>
              <Link
                href="/tutors"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 shadow-xs transition-colors hover:border-emerald-700 hover:text-emerald-900 sm:w-auto sm:text-base"
              >
                <BadgeCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                ভেরিফাইড টিউটর তুলনা করুন
              </Link>
            </div>
          </div>
        </section>

        {/* ৩. Trust Badges (মোবাইলে ২x২ গ্রিড) */}
        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12" aria-label="আমাদের বিশেষত্ব">
          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {trustBadges.map((badge) => {
              const Icon = badge.icon;
              return (
                <div
                  key={badge.title}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h2 className="mt-3 text-sm leading-snug font-bold text-slate-900 sm:text-base">
                    {badge.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {badge.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ৪. Latest Live Tuitions Preview */}
        <section id="live-tuitions" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold tracking-wide text-emerald-700 uppercase">
                লাইভ টিউশন বোর্ড
              </span>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                সর্বশেষ অনুমোদিত টিউশনসমূহ
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                নিরাপত্তার স্বার্থে অভিভাবকের ফোন নম্বর ও সুনির্দিষ্ট ঠিকানা এখানে গোপন রাখা হয়েছে।
              </p>
            </div>
            <Link
              href="/opportunities"
              className="hidden items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950 sm:inline-flex"
            >
              সব টিউশন দেখুন
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {latestTuitions.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {latestTuitions.map((tuition) => (
                <TuitionOpportunityCard key={tuition.id} tuition={tuition} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <BriefcaseBusiness className="mx-auto h-9 w-9 text-emerald-700/80" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-bold text-slate-900">
                নতুন অনুমোদিত টিউশন শীঘ্রই যুক্ত হচ্ছে
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                অভিভাবকের অনুরোধগুলো অ্যাডমিন কর্তৃক যাচাই ও অনুমোদিত হওয়ার পর এখানে প্রকাশিত হয়।
              </p>
            </div>
          )}

          <div className="mt-7 text-center">
            <Link
              href="/opportunities"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-emerald-900 shadow-xs transition-colors hover:border-emerald-700 hover:bg-emerald-50 sm:w-auto"
            >
              সব টিউশন দেখুন
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* ৫. How It Works (Tab Switcher) */}
        <section id="how-it-works" className="border-y border-slate-200 bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                TuitionRaj কীভাবে কাজ করে?
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                অভিভাবক ও টিউটর—উভয়ের জন্যই রয়েছে সহজ, স্বচ্ছ ও নিরাপদ ৩টি ধাপ।
              </p>
            </div>

            <HowItWorksTabs />
          </div>
        </section>

        {/* ৬. Free Tutor Portfolio Promo Banner */}
        <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800 p-6 text-white shadow-xl sm:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-emerald-400/15 blur-2xl"
            />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100 backdrop-blur-xs">
                  <Award className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                  টিউটরদের জন্য বিশেষ সুবিধা
                </div>

                <h2 className="mt-3 text-2xl leading-snug font-bold sm:text-3xl">
                  আপনার নিজস্ব ফ্রি পোর্টফোলিও ও ভেরিফাইড টিউটর ব্যাজ তৈরি করুন
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-emerald-100/90 sm:text-base">
                  ভেরিফিকেশন সম্পন্ন হলে প্রতিটি টিউটরের জন্য থাকছে প্রফেশনাল সাব-ডোমেইন পোর্টফোলিও এবং অভিভাবকদের আস্থা অর্জনের ভেরিফাইড ব্যাজ।
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-white">
                    <Globe className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    <code className="break-all font-mono text-emerald-200">tuitionraj.com/username</code>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-white">
                    <BadgeCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                    ভেরিফাইড টিউটর ব্যাজ
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <Link
                  href="/auth/sign-in"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-950 shadow-sm transition-colors hover:bg-emerald-50 sm:w-auto sm:text-base"
                >
                  ফ্রি পোর্টফোলিও ও অ্যাকাউন্ট খুলুন
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ৭. Rajshahi Areas Quick Filter */}
        <section id="areas" className="mx-auto max-w-6xl px-4 pt-12 pb-4 sm:px-6 sm:pt-16">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              রাজশাহীর এলাকা অনুযায়ী টিউশন খুঁজুন
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              যেকোনো এলাকায় ক্লিক করে ওই এলাকার প্রকাশিত টিউশনগুলো দেখুন।
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2.5 sm:gap-3">
            {rajshahiPrimaryAreas.map((area) => (
              <Link
                key={area}
                href={`/opportunities?area=${encodeURIComponent(area)}`}
                className="group inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-950 shadow-2xs transition-all hover:border-emerald-700 hover:bg-emerald-800 hover:text-white"
              >
                <MapPin className="h-3.5 w-3.5 text-emerald-700 group-hover:text-white" aria-hidden="true" />
                {rajshahiAreaLabels[area]}
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* ৮. Clean Footer & Floating WhatsApp Button */}
      <SiteFooter />
    </div>
  );
}
