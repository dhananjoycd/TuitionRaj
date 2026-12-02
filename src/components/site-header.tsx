import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container header-row">
        <Link className="brand" href="/" aria-label="TuitionRaj — হোম">
          <span className="brand-mark"><GraduationCap size={22} aria-hidden="true" /></span>
          <span>TuitionRaj</span>
        </Link>
        <nav className="nav-links" aria-label="প্রধান নেভিগেশন">
          <Link href="/#how-it-works">যেভাবে কাজ করে</Link>
          <Link href="/#areas">এলাকাসমূহ</Link>
          <Link href="/opportunities">টিউশনের সুযোগ</Link>
        </nav>
        <div className="nav-actions">
          <Link className="button button-secondary" href="/opportunities">টিউশনের সুযোগ</Link>
          <Link className="button button-primary" href="/tuition/request">টিউশন খুঁজুন</Link>
        </div>
      </div>
    </header>
  );
}
