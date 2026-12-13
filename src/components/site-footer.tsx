import Link from "next/link";
import { GraduationCap, Send } from "lucide-react";
import { publicSupportLinks } from "@/lib/public-links";
import { FloatingWhatsAppButton } from "@/components/floating-whatsapp";

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4Z" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <>
      <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
            <div>
              <Link href="/" className="inline-flex items-center gap-2 text-lg font-bold text-white">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-700 text-white">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>TuitionRaj.com</span>
              </Link>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                রাজশাহী শহরের অভিভাবক ও ভেরিফাইড হোম টিউটরদের জন্য নিরাপদ ও নির্ভরযোগ্য প্ল্যাটফর্ম।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {publicSupportLinks.telegramUrl ? (
                <a
                  href={publicSupportLinks.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-emerald-500 hover:bg-slate-800/80"
                >
                  <Send className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  অফিশিয়াল টেলিগ্রাম চ্যানেল
                </a>
              ) : (
                <span
                  title="অফিশিয়াল টেলিগ্রাম চ্যানেল লিংক শীঘ্রই যুক্ত হবে"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-800/60 px-4 py-2.5 text-sm font-medium text-slate-400"
                >
                  <Send className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                  অফিশিয়াল টেলিগ্রাম চ্যানেল
                </span>
              )}

              {publicSupportLinks.facebookUrl ? (
                <a
                  href={publicSupportLinks.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-emerald-500 hover:bg-slate-800/80"
                >
                  <span className="text-emerald-400">
                    <FacebookIcon />
                  </span>
                  ফেসবুক পেজ
                </a>
              ) : (
                <span
                  title="অফিশিয়াল ফেসবুক পেজ লিংক শীঘ্রই যুক্ত হবে"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-800/60 px-4 py-2.5 text-sm font-medium text-slate-400"
                >
                  <span className="text-emerald-500">
                    <FacebookIcon />
                  </span>
                  ফেসবুক পেজ
                </span>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} TuitionRaj.com — সর্বস্বত্ব সংরক্ষিত।</p>
            <div className="flex flex-wrap gap-5">
              <Link href="/tuition/request" className="hover:text-white">
                অভিভাবকের অনুরোধ
              </Link>
              <Link href="/track" className="hover:text-white">
                অনুরোধ ট্র্যাকিং
              </Link>
              <Link href="/opportunities" className="hover:text-white">
                টিউশন তালিকা
              </Link>
              <Link href="/tutors" className="hover:text-white">
                ভেরিফাইড টিউটর
              </Link>
              <Link href="/auth/sign-in" className="hover:text-white">
                টিউটর লগইন
              </Link>
              <Link href="/admin/sign-in" className="hover:text-white">
                অ্যাডমিন পোর্টাল
              </Link>
            </div>
          </div>
        </div>
      </footer>
      <FloatingWhatsAppButton />
    </>
  );
}
