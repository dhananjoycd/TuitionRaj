import Link from "next/link";
import { cookies } from "next/headers";
import { GraduationCap } from "lucide-react";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";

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

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-[72px] sm:px-6">
        <Link
          href="/"
          aria-label="TuitionRaj.com — হোম"
          className="inline-flex shrink-0 items-center gap-2 text-emerald-950 transition-opacity hover:opacity-90"
        >
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-800 text-white shadow-xs sm:h-9 sm:w-9">
            <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-[17px] font-bold tracking-tight sm:text-xl">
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

        <Link
          href={isTutor ? "/tutor" : "/auth/sign-in"}
          className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-emerald-800 px-2.5 py-2 text-[11.5px] font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900 min-[375px]:text-xs sm:px-4 sm:py-2.5 sm:text-sm"
        >
          {isTutor ? "টিউটর ড্যাশবোর্ড" : "টিউটর লগইন / রেজিস্ট্রেশন"}
        </Link>
      </div>
    </header>
  );
}
