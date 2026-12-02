import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, FileText, ShieldCheck } from "lucide-react";
import { TutorVerificationStatus } from "@/generated/prisma/client";
import { adminSignOut, reviewTutorVerification } from "@/app/admin/actions";
import { getPrisma } from "@/lib/prisma";
import { requireVerificationReviewer } from "@/lib/require-verification-reviewer";
import { getAreaLabel } from "@/lib/areas";

export const metadata: Metadata = { title: "টিউটর ভেরিফিকেশন রিভিউ" };
export const dynamic = "force-dynamic";

const statusTabs: Array<{ status: TutorVerificationStatus; label: string }> = [
  { status: "PENDING", label: "অপেক্ষমাণ" },
  { status: "NEEDS_RESUBMISSION", label: "পুনরায় জমা" },
  { status: "APPROVED", label: "অনুমোদিত" },
  { status: "REJECTED", label: "বাতিল" },
  { status: "SUSPENDED", label: "স্থগিত" },
];

export default async function AdminVerificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const reviewer = await requireVerificationReviewer();
  const prisma = getPrisma();
  const query = await searchParams;

  const requestedStatus = query.status as TutorVerificationStatus | undefined;
  const activeStatus: TutorVerificationStatus =
    requestedStatus && Object.values(TutorVerificationStatus).includes(requestedStatus)
      ? requestedStatus
      : "PENDING";

  const profiles = await prisma.tutorProfile.findMany({
    where: { verificationStatus: activeStatus },
    orderBy: { updatedAt: "desc" },
    take: 30,
    select: {
      id: true,
      username: true,
      fullName: true,
      phone: true,
      institution: true,
      department: true,
      academicYear: true,
      preferredAreas: true,
      verificationStatus: true,
      verificationNote: true,
      updatedAt: true,
      user: { select: { email: true } },
      documents: {
        orderBy: { uploadedAt: "desc" },
        take: 3,
        select: {
          id: true,
          documentType: true,
          originalFilename: true,
          sizeBytes: true,
          uploadedAt: true,
        },
      },
    },
  });

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> টিউটর পরিচয় যাচাই</p>
            <h1 className="form-title">টিউটর ভেরিফিকেশন কিউ</h1>
            <p className="form-subtitle">প্রমাণপত্র শুধুমাত্র যাচাইয়ের জন্য। অনুমোদনের আগে আইডি কার্ড ও তথ্য মিলিয়ে দেখুন।</p>
          </div>
          <div className="admin-account">
            <Link className="button button-secondary" href="/admin/requests">অনুরোধ</Link>
            <Link className="button button-secondary" href="/admin/payments">পেমেন্ট</Link>
            <Link className="button button-secondary" href="/admin/applications">আবেদন</Link>
            <span>{reviewer.email}</span>
            <form action={adminSignOut}><button className="button button-secondary">সাইন আউট</button></form>
          </div>
        </div>

        <nav className="checkbox-grid" style={{ marginBottom: 20 }} aria-label="ভেরিফিকেশন অবস্থা ফিল্টার">
          {statusTabs.map((tab) => (
            <Link
              key={tab.status}
              href={`/admin/verifications?status=${tab.status}`}
              className={tab.status === activeStatus ? "button button-primary" : "button button-secondary"}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        {profiles.length === 0 ? (
          <section className="form-card empty-state">
            <h2>এই তালিকায় কোনো ভেরিফিকেশন নেই</h2>
            <p>টিউটররা নথি জমা দিলে এখানে পর্যালোচনার জন্য দেখা যাবে।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {profiles.map((profile) => (
              <article className="admin-request-card" key={profile.id}>
                <div className="request-card-heading">
                  <div>
                    <span className="status-badge">{profile.verificationStatus}</span>
                    <h2>{profile.fullName} (@{profile.username})</h2>
                    <p className="request-reference">{profile.institution}{profile.department ? ` · ${profile.department}` : ""}</p>
                  </div>
                  <time dateTime={profile.updatedAt.toISOString()}>
                    {profile.updatedAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
                  </time>
                </div>

                <dl className="admin-request-details">
                  <div><dt>ইমেইল</dt><dd>{profile.user.email}</dd></div>
                  <div><dt>ফোন</dt><dd>{profile.phone}</dd></div>
                  <div><dt>বর্ষ / ডিগ্রি</dt><dd>{profile.academicYear || "উল্লেখ নেই"}</dd></div>
                  <div className="detail-wide">
                    <dt>পছন্দের এলাকা</dt>
                    <dd>{profile.preferredAreas.map(getAreaLabel).join(", ") || "উল্লেখ নেই"}</dd>
                  </div>
                  <div className="detail-wide">
                    <dt>জমা দেওয়া নথি</dt>
                    <dd>
                      {profile.documents.length === 0 ? (
                        "কোনো নথি নেই"
                      ) : (
                        <div className="checkbox-grid">
                          {profile.documents.map((doc) => (
                            <a
                              key={doc.id}
                              href={`/api/admin/verification/${doc.id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="button button-secondary"
                            >
                              <FileText size={16} aria-hidden="true" />
                              {doc.documentType} ({Math.ceil(doc.sizeBytes / 1024)} KB)
                            </a>
                          ))}
                        </div>
                      )}
                    </dd>
                  </div>
                </dl>

                {(profile.verificationStatus === "PENDING" || profile.verificationStatus === "NEEDS_RESUBMISSION") && (
                  <div className="request-card-footer">
                    <form action={reviewTutorVerification} style={{ width: "100%", display: "grid", gap: 10 }}>
                      <input type="hidden" name="profileId" value={profile.id} />
                      <input
                        className="control"
                        name="verificationNote"
                        maxLength={400}
                        placeholder="মন্তব্য (বাতিল বা পুনরায় জমার জন্য কারণ লেখা বাধ্যতামূলক)"
                        defaultValue={profile.verificationNote ?? ""}
                      />
                      <div className="request-actions">
                        <button className="button button-primary" name="targetStatus" value="APPROVED" type="submit">
                          <BadgeCheck size={16} aria-hidden="true" /> অনুমোদন করুন
                        </button>
                        <button className="button button-secondary" name="targetStatus" value="NEEDS_RESUBMISSION" type="submit">
                          পুনরায় জমা দিতে বলুন
                        </button>
                        <button className="button button-secondary" name="targetStatus" value="REJECTED" type="submit">
                          বাতিল করুন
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
