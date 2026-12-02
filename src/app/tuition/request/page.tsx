import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { GuardianRequestForm } from "./request-form";

export const metadata: Metadata = {
  title: "টিউশনের অনুরোধ জানান",
  description: "রাজশাহীতে টিউটর খুঁজতে আপনার টিউশনের প্রয়োজনীয়তা জানান।",
};

export default function GuardianRequestPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="request-main">
        <div className="container">
          <p className="breadcrumbs"><Link href="/">হোম</Link> / টিউশনের অনুরোধ</p>
          <div className="form-layout">
            <section className="form-card" aria-labelledby="request-title">
              <GuardianRequestForm />
            </section>
            <aside className="side-card">
              <h2>আপনার তথ্য কীভাবে ব্যবহার হবে</h2>
              <p>ফোন নম্বর দেওয়া বাধ্যতামূলক। অনুরোধটি দেখার অনুমতি শুধু নির্দিষ্ট অনুমতিপ্রাপ্ত প্রতিনিধির থাকবে; তিনি আপনার সঙ্গে সরাসরি ফোনে কথা বলবেন।</p>
              <div className="side-note">
                <LockKeyhole size={19} aria-hidden="true" />
                <p>আপনার ফোন নম্বর প্রকাশ্য টিউশন তালিকায় দেখানো হবে না।</p>
              </div>
              <div className="side-note">
                <p>জমা দেওয়ার আগে আপনার দেওয়া তথ্য যাচাই ও সংশোধনের সুযোগ থাকবে।</p>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
