import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Coins, ShieldCheck, XCircle } from "lucide-react";
import { PaymentSubmissionStatus } from "@/generated/prisma/client";
import { adminSignOut } from "@/app/admin/actions";
import { reviewPaymentSubmission } from "@/app/admin/payments/actions";
import { getPrisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/require-admin-permission";

export const metadata: Metadata = { title: "পেমেন্ট ও ক্রেডিট রিভিউ" };
export const dynamic = "force-dynamic";

const statusTabs: Array<{ status: PaymentSubmissionStatus; label: string }> = [
  { status: "PENDING_REVIEW", label: "অপেক্ষমাণ" },
  { status: "NEEDS_INFORMATION", label: "তথ্য প্রয়োজন" },
  { status: "APPROVED", label: "অনুমোদিত" },
  { status: "REJECTED", label: "বাতিল" },
];

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const reviewer = await requireAdminPermission("FINANCE_REVIEW");
  const prisma = getPrisma();
  const query = await searchParams;

  const requestedStatus = query.status as PaymentSubmissionStatus | undefined;
  const activeStatus: PaymentSubmissionStatus =
    requestedStatus && Object.values(PaymentSubmissionStatus).includes(requestedStatus)
      ? requestedStatus
      : "PENDING_REVIEW";

  const submissions = await prisma.paymentSubmission.findMany({
    where: { status: activeStatus },
    orderBy: { createdAt: "desc" },
    take: 30,
    select: {
      id: true,
      channel: true,
      amountBdt: true,
      creditsRequested: true,
      senderPhone: true,
      trxId: true,
      status: true,
      reviewNote: true,
      createdAt: true,
      tutorUser: {
        select: {
          email: true,
          tutorProfile: { select: { fullName: true, username: true } },
        },
      },
    },
  });

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> ফাইন্যান্স ও ওয়ালেট</p>
            <h1 className="form-title">ম্যানুয়াল পেমেন্ট রিভিউ</h1>
            <p className="form-subtitle">bKash/Nagad TrxID আলাদাভাবে মিলিয়ে তারপর অনুমোদন করুন। অনুমোদনে একবারই ক্রেডিট যুক্ত হবে।</p>
          </div>
          <div className="admin-account">
            <Link className="button button-secondary" href="/admin/requests">অনুরোধ</Link>
            <Link className="button button-secondary" href="/admin/verifications">ভেরিফিকেশন</Link>
            <Link className="button button-secondary" href="/admin/applications">আবেদন</Link>
            <span>{reviewer.email}</span>
            <form action={adminSignOut}><button className="button button-secondary">সাইন আউট</button></form>
          </div>
        </div>

        <nav className="checkbox-grid" style={{ marginBottom: 20 }} aria-label="পেমেন্ট অবস্থা ফিল্টার">
          {statusTabs.map((tab) => (
            <Link
              key={tab.status}
              href={`/admin/payments?status=${tab.status}`}
              className={tab.status === activeStatus ? "button button-primary" : "button button-secondary"}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        {submissions.length === 0 ? (
          <section className="form-card empty-state">
            <h2>এই তালিকায় কোনো পেমেন্ট জমা নেই</h2>
            <p>টিউটররা টপ-আপ TrxID জমা দিলে এখানে দেখা যাবে।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {submissions.map((item) => (
              <article className="admin-request-card" key={item.id}>
                <div className="request-card-heading">
                  <div>
                    <span className="status-badge">{item.channel} · {item.status}</span>
                    <h2>
                      <Coins size={18} style={{ display: "inline", marginRight: 6 }} aria-hidden="true" />
                      {item.amountBdt} টাকা → {item.creditsRequested} ক্রেডিট
                    </h2>
                    <p className="request-reference">
                      টিউটর: {item.tutorUser.tutorProfile?.fullName ?? item.tutorUser.email} (@{item.tutorUser.tutorProfile?.username ?? "tutor"})
                    </p>
                  </div>
                  <time dateTime={item.createdAt.toISOString()}>
                    {item.createdAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
                  </time>
                </div>

                <dl className="admin-request-details">
                  <div><dt>TrxID</dt><dd style={{ fontFamily: "monospace" }}>{item.trxId}</dd></div>
                  <div><dt>প্রেরক নম্বর</dt><dd>{item.senderPhone}</dd></div>
                  <div><dt>ইমেইল</dt><dd>{item.tutorUser.email}</dd></div>
                  {item.reviewNote && <div className="detail-wide"><dt>মন্তব্য</dt><dd>{item.reviewNote}</dd></div>}
                </dl>

                {(item.status === "PENDING_REVIEW" || item.status === "NEEDS_INFORMATION") && (
                  <div className="request-card-footer">
                    <form action={reviewPaymentSubmission} style={{ width: "100%", display: "grid", gap: 10 }}>
                      <input type="hidden" name="submissionId" value={item.id} />
                      <input
                        className="control"
                        name="reviewNote"
                        maxLength={300}
                        placeholder="মন্তব্য (বাতিল বা তথ্য চাওয়ার ক্ষেত্রে কারণ লেখা আবশ্যক)"
                      />
                      <div className="request-actions">
                        <button className="button button-primary" name="actionType" value="APPROVE" type="submit">
                          <CheckCircle2 size={16} aria-hidden="true" /> অনুমোদন ও ক্রেডিট দিন
                        </button>
                        <button className="button button-secondary" name="actionType" value="NEEDS_INFORMATION" type="submit">
                          তথ্য প্রয়োজন
                        </button>
                        <button className="button button-secondary" name="actionType" value="REJECT" type="submit">
                          <XCircle size={16} aria-hidden="true" /> বাতিল করুন
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
