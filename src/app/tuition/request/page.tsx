import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { GuardianRequestForm } from "./request-form";

export const metadata: Metadata = {
  title: "টিউশনের অনুরোধ জানান",
  description: "রাজশাহীতে টিউটর খুঁজতে আপনার টিউশনের প্রয়োজনীয়তা জানান।",
};

export default async function GuardianRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ tutor?: string }>;
}) {
  const query = await searchParams;
  const rawTutor = query.tutor?.trim().toLowerCase() ?? "";
  const requestedTutor = /^[a-z0-9-]{3,24}$/.test(rawTutor) ? rawTutor : "";

  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="request-main">
        <div className="container">
          <p className="breadcrumbs"><Link href="/">হোম</Link> / টিউশনের অনুরোধ</p>
          <div className="form-layout">
            <section className="form-card" aria-labelledby="request-title">
              <GuardianRequestForm initialRequestedTutor={requestedTutor} />
            </section>
            <aside className="side-card">
              <h2>আপনার তথ্য কীভাবে ব্যবহার হবে</h2>
              <p>ফোন নম্বর ও সুনির্দিষ্ট ঠিকানা সম্পূর্ণ গোপন থাকবে। শুধুমাত্র অনুমতিপ্রাপ্ত অ্যাডমিন ও আপনার চূড়ান্তভাবে নির্বাচিত টিউটর তা দেখতে পাবেন।</p>
              <div className="side-note">
                <LockKeyhole size={19} aria-hidden="true" />
                <p>আপনার ফোন নম্বর ও বাসার ঠিকানা প্রকাশ্য টিউশন তালিকায় কখনোই দেখানো হবে না।</p>
              </div>
              <div className="side-note">
                <p>জমা দেওয়ার পর একটি নিরাপদ ট্র্যাকিং কোড পাবেন, যা দিয়ে <Link href="/track" className="font-bold underline">লাইভ অবস্থা দেখা ও আপডেট</Link> করা যাবে।</p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
