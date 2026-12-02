import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <span>© {new Date().getFullYear()} TuitionRaj.com</span>
        <span>রাজশাহীকেন্দ্রিক টিউশন খোঁজার সহজ ঠিকানা</span>
        <Link href="/tuition/request">অভিভাবকের অনুরোধ</Link>
      </div>
    </footer>
  );
}
