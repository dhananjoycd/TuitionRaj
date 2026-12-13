import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TrackRequestClient } from "@/app/track/track-client";

export const metadata: Metadata = {
  title: "টিউশন অনুরোধ ট্র্যাক করুন",
  description: "আপনার ট্র্যাকিং কোড দিয়ে টিউশন অনুরোধের লাইভ অবস্থা জানুন।",
};

export const dynamic = "force-dynamic";

export default async function TrackRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const query = await searchParams;
  const initialCode = query.code?.trim().toUpperCase() ?? "";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <p className="mb-3 text-xs font-semibold text-slate-500">
          <Link href="/" className="hover:text-emerald-800">হোম</Link> / অনুরোধ ট্র্যাকিং
        </p>
        <TrackRequestClient initialCode={initialCode} />
      </main>
      <SiteFooter />
    </div>
  );
}
