import Link from "next/link";
import { ArrowRight, BookOpenCheck, MapPin, ShieldCheck, UserRoundSearch } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { rajshahiAreaLabels, rajshahiAreas } from "@/lib/areas";

export default function HomePage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="eyebrow"><MapPin size={16} aria-hidden="true" /> রাজশাহীর জন্য, বাংলায়</span>
              <h1>আপনার সন্তানের জন্য উপযুক্ত টিউটর খুঁজুন</h1>
              <p className="hero-copy">
                টিউশনের প্রয়োজনীয়তা জানান। আমাদের প্রতিনিধি আপনার দেওয়া নম্বরে সরাসরি যোগাযোগ করে পরবর্তী ধাপে সহায়তা করবেন।
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/tuition/request">
                  টিউশন খুঁজতে শুরু করুন <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <Link className="button button-secondary" href="/opportunities">আমি টিউটর</Link>
              </div>
            </div>
            <aside className="hero-card" aria-label="টিউশন অনুরোধের ধাপ">
              <h2>সহজ তিনটি ধাপ</h2>
              <p>আপনার প্রয়োজন জানান, তারপর আমরা যোগাযোগ করব।</p>
              <ol className="quick-steps">
                <li><span className="step-number">১</span><span>টিউশনের তথ্য ও ফোন নম্বর দিন</span></li>
                <li><span className="step-number">২</span><span>জমা দেওয়ার আগে তথ্য দেখে নিন</span></li>
                <li><span className="step-number">৩</span><span>আমাদের প্রতিনিধি আপনার সঙ্গে ফোনে কথা বলবেন</span></li>
              </ol>
            </aside>
          </div>
        </section>

        <section className="section" id="how-it-works">
          <div className="container">
            <div className="section-heading">
              <h2>অভিভাবক ও টিউটরের জন্য সহজ পথ</h2>
              <p>প্রয়োজন জানান বা আপনার এলাকায় টিউশনের সুযোগ দেখুন।</p>
            </div>
            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-icon"><UserRoundSearch size={22} aria-hidden="true" /></div>
                <h3>অভিভাবকের অনুরোধ</h3>
                <p>অ্যাকাউন্ট ছাড়াই বাংলায় তথ্য দিন। ফোন নম্বরটি আমাদের প্রতিনিধির সঙ্গে যোগাযোগের জন্য ব্যবহার হবে।</p>
                <Link className="button button-text" href="/tuition/request">অনুরোধ লিখুন <ArrowRight size={16} /></Link>
              </article>
              <article className="feature-card">
                <div className="feature-icon"><BookOpenCheck size={22} aria-hidden="true" /></div>
                <h3>টিউশনের সুযোগ</h3>
                <p>প্রকাশিত টিউশনের বিবরণ দেখুন। অভিভাবকের ব্যক্তিগত যোগাযোগের তথ্য প্রকাশ্য নয়।</p>
                <Link className="button button-text" href="/opportunities">সুযোগ দেখুন <ArrowRight size={16} /></Link>
              </article>
              <article className="feature-card">
                <div className="feature-icon"><ShieldCheck size={22} aria-hidden="true" /></div>
                <h3>তথ্যের গোপনীয়তা</h3>
                <p>অনুরোধের ফোন নম্বর প্রকাশ্য পৃষ্ঠায় দেখানো হয় না; নির্ধারিত অ্যাডমিন অনুমতি দরকার।</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="areas">
          <div className="container">
            <div className="section-heading">
              <h2>রাজশাহীর পরিচিত এলাকায়</h2>
              <p>আপনার কাছাকাছি এলাকার নাম বেছে নিন। তালিকাটি সময়ের সঙ্গে বাড়তে পারে।</p>
            </div>
            <div className="area-list">
              {rajshahiAreas.filter((area) => area !== "অন্যান্য").map((area) => (
                <span className="area-chip" key={area}>{rajshahiAreaLabels[area]}</span>
              ))}
            </div>
          </div>
        </section>

        <section className="container">
          <div className="cta-band">
            <div>
              <h2>টিউটর খুঁজছেন?</h2>
              <p>প্রয়োজনীয় তথ্য দিন—আমাদের প্রতিনিধি ফোনে আপনার সঙ্গে কথা বলবেন।</p>
            </div>
            <Link className="button button-secondary" href="/tuition/request">অনুরোধ জমা দিন</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
