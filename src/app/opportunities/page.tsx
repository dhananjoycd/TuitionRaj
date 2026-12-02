import Link from "next/link";
import { SearchX } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function OpportunitiesPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="request-main">
        <div className="container">
          <div className="form-card" style={{ maxWidth: 720, marginInline: "auto", textAlign: "center" }}>
            <span className="confirmation-mark" style={{ marginInline: "auto" }}><SearchX size={26} aria-hidden="true" /></span>
            <h1 className="form-title">এখনো কোনো টিউশনের সুযোগ প্রকাশিত হয়নি</h1>
            <p className="form-subtitle">প্রকাশিত ও খোলা সুযোগ এখানে দেখা যাবে। অভিভাবকের ফোন নম্বর বা সঠিক ঠিকানা এই পাতায় দেখানো হবে না।</p>
            <Link className="button button-primary" href="/">হোমে ফিরুন</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
