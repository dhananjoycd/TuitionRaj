import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { AdminSignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "অ্যাডমিন প্রবেশ" };
export const dynamic = "force-dynamic";

export default async function AdminSignInPage() {
  const session = await auth();
  if (session?.user) return <main className="request-main"><div className="container"><Link href="/admin/requests">অনুরোধের তালিকায় যান</Link></div></main>;

  return (
    <main className="request-main">
      <div className="container">
        <section className="form-card" style={{ maxWidth: 540, marginInline: "auto" }}>
          <p className="eyebrow">সীমিত অনুমতিপ্রাপ্ত কর্মী</p>
          <h1 className="form-title">অ্যাডমিন প্রবেশ</h1>
          <p className="form-subtitle">অনুরোধ পর্যালোচনার অনুমতি, পাসওয়ার্ড এবং প্রমাণীকরণ অ্যাপের কোড প্রয়োজন।</p>
          <AdminSignInForm />
        </section>
      </div>
    </main>
  );
}
