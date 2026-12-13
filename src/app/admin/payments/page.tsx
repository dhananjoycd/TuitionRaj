import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Coins, ShieldCheck, XCircle } from "lucide-react";
import { PaymentSubmissionStatus } from "@/generated/prisma/client";
import { reviewPaymentSubmission } from "@/app/admin/payments/actions";
import { AdminNav } from "@/components/admin-nav";
import { getPrisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/require-admin-permission";
import { paymentStatusLabels } from "@/lib/status-labels";

export const metadata: Metadata = { title: "পেমেন্ট ও ক্রেডিট রিভিউ" };
export const dynamic = "force-dynamic";

const pageSize = 20;

const statusTabs: Array<{ status: PaymentSubmissionStatus; label: string }> = [
  { status: "PENDING_REVIEW", label: "অপেক্ষমাণ" },
  { status: "NEEDS_INFORMATION", label: "তথ্য প্রয়োজন" },
  { status: "APPROVED", label: "অনুমোদিত" },
  { status: "REJECTED", label: "বাতিল" },
];

const feedbackAlerts: Record<string, { tone: string; text: string }> = {
  approved: { tone: "alert-success", text: "পেমেন্ট অনুমোদিত হয়েছে এবং টিউটরের ওয়ালেটে ক্রেডিট যুক্ত হয়েছে।" },
  rejected: { tone: "alert-success", text: "পেমেন্ট জমাটি বাতিল করা হয়েছে।" },
  needs_information: { tone: "alert-success", text: "টিউটরের কাছে অতিরিক্ত তথ্য চাওয়া হয়েছে।" },
  note_required: { tone: "alert-error", text: "বাতিল বা তথ্য চাওয়ার ক্ষেত্রে মন্তব্য লেখা বাধ্যতামূলক।" },
  already_processed: { tone: "alert-error", text: "এই পেমেন্ট লেনদেনটি ইতিমধ্যে প্রক্রিয়াজাত করা হয়েছে (দ্বৈত ক্রেডিট ব্লক)।" },
  invalid: { tone: "alert-error", text: "পেমেন্ট অনুরোধটি সঠিক নয়।" },
};

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string; feedback?: string }>;
}) {
  const reviewer = await requireAdminPermission("FINANCE_REVIEW");
  const prisma = getPrisma();
  const query = await searchParams;

  const requestedStatus = query.status as PaymentSubmissionStatus | undefined;
  const activeStatus: PaymentSubmissionStatus =
    requestedStatus && Object.values(PaymentSubmissionStatus).includes(requestedStatus)
      ? requestedStatus
      : "PENDING_REVIEW";

  const search = query.q?.trim() ?? "";
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
  const feedback = query.feedback ? feedbackAlerts[query.feedback] : null;

  const where = {
    status: activeStatus,
    ...(search
      ? {
          OR: [
            { trxId: { contains: search, mode: "insensitive" as const } },
            { senderPhone: { contains: search } },
            { tutorUser: { email: { contains: search, mode: "insensitive" as const } } },
            { tutorUser: { tutorProfile: { username: { contains: search, mode: "insensitive" as const } } } },
          ],
        }
      : {}),
  };

  const [submissions, total] = await Promise.all([
    prisma.paymentSubmission.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        packageId: true,
        channel: true,
        amountBdt: true,
        creditsRequested: true,
        senderPhone: true,
        trxId: true,
        status: true,
        reviewNote: true,
        issueNote: true,
        issueReportedAt: true,
        createdAt: true,
        tutorUser: {
          select: {
            email: true,
            tutorProfile: { select: { fullName: true, username: true } },
          },
        },
      },
    }),
    prisma.paymentSubmission.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const filterSuffix = search ? `&q=${encodeURIComponent(search)}` : "";

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> ফাইন্যান্স ও ওয়ালেট</p>
            <h1 className="form-title">ম্যানুয়াল পেমেন্ট রিভিউ</h1>
            <p className="form-subtitle">bKash/Nagad TrxID আলাদাভাবে মিলিয়ে তারপর অনুমোদন করুন। অনুমোদনে একবারই ক্রেডিট যুক্ত হবে।</p>
          </div>
          <AdminNav active="payments" reviewerEmail={reviewer.email} />
        </div>

        {feedback && (
          <div role="status" className={`alert ${feedback.tone}`}>
            <strong>{feedback.text}</strong>
          </div>
        )}

        <nav className="checkbox-grid" style={{ marginBottom: 16 }} aria-label="পেমেন্ট অবস্থা ফিল্টার">
          {statusTabs.map((tab) => (
            <Link
              key={tab.status}
              href={`/admin/payments?status=${tab.status}${filterSuffix}`}
              className={tab.status === activeStatus ? "button button-primary" : "button button-secondary"}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <form method="GET" action="/admin/payments" className="form-card" style={{ padding: 16, marginBottom: 20 }}>
          <input type="hidden" name="status" value={activeStatus} />
          <div className="field-grid" style={{ gridTemplateColumns: "1fr auto", alignItems: "end" }}>
            <div className="field">
              <label htmlFor="pay-search">খুঁজুন (TrxID, প্রেরক নম্বর, ইমেইল বা ইউজারনেম)</label>
              <input id="pay-search" className="control" name="q" defaultValue={search} placeholder="যেমন: BJK7X92M1Q অথবা 017..." />
            </div>
            <button className="button button-primary" type="submit">খুঁজুন</button>
          </div>
        </form>

        {submissions.length === 0 ? (
          <section className="form-card empty-state">
            <h2>এই তালিকায় কোনো পেমেন্ট জমা নেই</h2>
            <p>টিউটররা টপ-আপ TrxID জমা দিলে এখানে দেখা যাবে।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {submissions.map((item) => {
              const statusMeta = paymentStatusLabels[item.status];
              return (
                <article className="admin-request-card" key={item.id}>
                  <div className="request-card-heading">
                    <div>
                      <span className="status-badge">{item.channel} · {statusMeta.label}</span>
                      <h2>
                        <Coins size={18} style={{ display: "inline", marginRight: 6 }} aria-hidden="true" />
                        {item.amountBdt} টাকা → {item.creditsRequested} ক্রেডিট
                      </h2>
                      <p className="request-reference">
                        টিউটর: {item.tutorUser.tutorProfile?.fullName ?? item.tutorUser.email} (@{item.tutorUser.tutorProfile?.username ?? "tutor"})
                        {item.packageId ? ` · প্যাকেজ: ${item.packageId}` : ""}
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
                    {item.reviewNote && <div className="detail-wide"><dt>অ্যাডমিনের মন্তব্য</dt><dd>{item.reviewNote}</dd></div>}
                    {item.issueNote && (
                      <div className="detail-wide" style={{ background: "#fffbeb", padding: 10, borderRadius: 10 }}>
                        <dt style={{ color: "#92400e", fontWeight: 700 }}>টিউটরের রিপোর্টকৃত সমস্যা</dt>
                        <dd>{item.issueNote}</dd>
                      </div>
                    )}
                  </dl>

                  {(item.status === "PENDING_REVIEW" || item.status === "NEEDS_INFORMATION") && (
                    <div className="request-card-footer">
                      <form action={reviewPaymentSubmission} style={{ width: "100%", display: "grid", gap: 10 }}>
                        <input type="hidden" name="submissionId" value={item.id} />
                        <input
                          className="control"
                          name="reviewNote"
                          maxLength={300}
                          placeholder="মন্তব্য (বাতিল বা তথ্য চাওয়ার ক্ষেত্রে কারণ লেখা আবশ্যক)"
                        />
                        <div className="request-actions">
                          <button className="button button-primary" name="actionType" value="APPROVE" type="submit">
                            <CheckCircle2 size={16} aria-hidden="true" /> অনুমোদন ও ক্রেডিট দিন
                          </button>
                          <button className="button button-secondary" name="actionType" value="NEEDS_INFORMATION" type="submit">
                            তথ্য প্রয়োজন
                          </button>
                          <button className="button button-secondary" name="actionType" value="REJECT" type="submit">
                            <XCircle size={16} aria-hidden="true" /> বাতিল করুন
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <nav className="pagination" aria-label="পেমেন্ট পৃষ্ঠা">
          {currentPage > 1 && <Link className="button button-secondary" href={`/admin/payments?status=${activeStatus}&page=${currentPage - 1}${filterSuffix}`}>আগের পৃষ্ঠা</Link>}
          <span>পৃষ্ঠা {currentPage} / {totalPages} ({total}টি)</span>
          {currentPage < totalPages && <Link className="button button-secondary" href={`/admin/payments?status=${activeStatus}&page=${currentPage + 1}${filterSuffix}`}>পরের পৃষ্ঠা</Link>}
        </nav>
      </div>
    </main>
  );
}
