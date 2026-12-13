"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const navItems = [
  { href: "/#live-tuitions", label: "লাইভ টিউশন" },
  { href: "/tutors", label: "ভেরিফাইড টিউটর" },
  { href: "/#how-it-works", label: "কাজের ধাপ" },
  { href: "/#areas", label: "এলাকাসমূহ" },
  { href: "/track", label: "অনুরোধ ট্র্যাক" },
  { href: "/tuition/request", label: "টিউটর অনুরোধ" },
];

export function MobileNavMenu({
  ctaHref,
  ctaLabel,
}: {
  ctaHref: string;
  ctaLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="mobile-nav-drawer"
        aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-emerald-700 hover:text-emerald-900 cursor-pointer"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>

      {open && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-16 z-40 bg-slate-950/25 sm:top-[72px]"
          />
          <nav
            id="mobile-nav-drawer"
            aria-label="মোবাইল নেভিগেশন"
            className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-slate-200 bg-white px-4 py-4 shadow-lg"
          >
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-slate-100 pt-3">
              <Link
                href={ctaHref}
                onClick={() => setOpen(false)}
                className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-900"
              >
                {ctaLabel}
              </Link>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
