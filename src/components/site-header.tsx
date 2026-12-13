import Link from "next/link";
import { cookies } from "next/headers";
import { GraduationCap } from "lucide-react";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { MobileNavMenu } from "@/components/mobile-nav-menu";

export async function SiteHeader() {
  let isTutor = false;
  try {
    const cookieStore = await cookies();
    const hasSessionCookie = cookieStore
      .getAll()
      .some(
        (cookie) =>
          cookie.name.startsWith("authjs.session-token") ||
          cookie.name.startsWith("__Secure-authjs.session-token"),
      );
    if (hasSessionCookie) {
      const session = await auth();
      isTutor = session?.user?.role === UserRole.TUTOR;
    }
  } catch {
    isTutor = false;
  }

  const ctaHref = isTutor ? "/tutor" : "/auth/sign-in";
  const ctaLabel = isTutor ? "টিউটর ড্যাশবোর্ড" : "টিউটর লগইন / রেজিস্ট্রেশন";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-[72px] sm:px-6">
        <Link
          href="/"
          aria-label="TuitionRaj.com — হোম"
          className="inline-flex min-w-0 shrink-0 items-center gap-2 text-emerald-950 transition-opacity hover:opacity-90"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-800 text-white shadow-xs sm:h-9 sm:w-9">
            <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-[16px] font-bold tracking-tight min-[360px]:text-[17px] sm:text-xl">
            TuitionRaj<span className="text-emerald-700">.com</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex" aria-label="প্রধান নেভিগেশন">
          <Link className="transition-colors hover:text-emerald-800" href="/#live-tuitions">
            লাইভ টিউশন
          </Link>
          <Link className="transition-colors hover:text-emerald-800" href="/tutors">
            ভেরিফাইড টিউটর
          </Link>
          <Link className="transition-colors hover:text-emerald-800" href="/#how-it-works">
            কাজের ধাপ
          </Link>
          <Link className="transition-colors hover:text-emerald-800" href="/#areas">
            এলাকাসমূহ
          </Link>
          <Link className="transition-colors hover:text-emerald-800" href="/track">
            অনুরোধ ট্র্যাক
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={ctaHref}
            className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-emerald-800 px-2.5 py-2 text-[11px] font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900 min-[375px]:text-xs sm:px-4 sm:py-2.5 sm:text-sm"
          >
            <span className="min-[400px]:hidden">{isTutor ? "ড্যাশবোর্ড" : "টিউটর লগইন"}</span>
            <span className="hidden min-[400px]:inline">{ctaLabel}</span>
          </Link>
          <MobileNavMenu ctaHref={ctaHref} ctaLabel={ctaLabel} />
        </div>
      </div>
    </header>
  );
}
