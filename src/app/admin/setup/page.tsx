import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { AdminSetupForm } from "./setup-form";

export const metadata: Metadata = { title: "প্রাথমিক অ্যাডমিন সেটআপ" };
export const dynamic = "force-dynamic";

export default async function AdminSetupPage() {
  const prisma = getPrisma();
  const admin = await prisma.user.findFirst({ where: { role: UserRole.ADMIN }, select: { id: true } });
  if (admin) redirect("/admin/sign-in");

  return (
    <main className="request-main">
      <div className="container">
        <section className="form-card" style={{ maxWidth: 600, marginInline: "auto" }}>
          <p className="eyebrow">একবারের নিরাপদ সেটআপ</p>
          <h1 className="form-title">প্রাথমিক অ্যাডমিন তৈরি করুন</h1>
          <p className="form-subtitle">এটি শুধু তখনই কাজ করবে, যখন তথ্যভান্ডারে কোনো অ্যাডমিন নেই এবং সার্ভারে একবারের সেটআপ সংকেত দেওয়া আছে। প্রমাণীকরণ অ্যাপে সময়ভিত্তিক নিরাপত্তা কোড যুক্ত করতে হবে।</p>
          <AdminSetupForm />
        </section>
      </div>
    </main>
  );
}
