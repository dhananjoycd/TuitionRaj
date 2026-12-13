import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, FileText, ShieldCheck } from "lucide-react";
import { TutorVerificationStatus } from "@/generated/prisma/client";
import { reviewTutorVerification } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin-nav";
import { getAreaLabel, isRajshahiArea, rajshahiAreaLabels, rajshahiAreas } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";
import { requireVerificationReviewer } from "@/lib/require-verification-reviewer";
import { verificationStatusLabels } from "@/lib/status-labels";

export const metadata: Metadata = { title: "টিউটর ভেরিফিকেশন রিভিউ" };
export const dynamic = "force-dynamic";

const pageSize = 20;

const statusTabs: Array<{ status: TutorVerificationStatus; label: string }> = [
  { status: "PENDING", label: "অপেক্ষমাণ" },
  { status: "NEEDS_RESUBMISSION", label: "পুনরায় জমা" },
  { status: "APPROVED", label: "অনুমোদিত" },
  { status: "REJECTED", label: "বাতিল" },
  { status: "SUSPENDED", label: "স্থগিত" },
];

const feedbackAlerts: Record<string, { tone: string; text: string }> = {
  approved: { tone: "alert-success", text: "টিউটর ভেরিফিকেশন অনুমোদিত হয়েছে।" },
  needs_resubmission: { tone: "alert-success", text: "টিউটরকে পুনরায় নথি জমা দেওয়ার নির্দেশ পাঠানো হয়েছে।" },
  rejected: { tone: "alert-success", text: "টিউটর ভেরিফিকেশন বাতিল করা হয়েছে।" },
  suspended: { tone: "alert-success", text: "টিউটর অ্যাকাউন্ট স্থগিত করা হয়েছে।" },
  note_required: { tone: "alert-error", text: "বাতিল, পুনরায় জমা বা স্থগিত করার জন্য কারণ লেখা বাধ্যতামূলক।" },
  already_processed: { tone: "alert-error", text: "এই ভেরিফিকেশন অবস্থা ইতিমধ্যে পরিবর্তিত হয়েছে।" },
  invalid: { tone: "alert-error", text: "তথ্য সঠিক নয়।" },
};

export default async function AdminVerificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; area?: string; page?: string; feedback?: string }>;
}) {
  const reviewer = await requireVerificationReviewer();
  const prisma = getPrisma();
  const query = await searchParams;

  const requestedStatus = query.status as TutorVerificationStatus | undefined;
  const activeStatus: TutorVerificationStatus =
    requestedStatus && Object.values(TutorVerificationStatus).includes(requestedStatus)
      ? requestedStatus
      : "PENDING";

  const search = query.q?.trim() ?? "";
  const activeArea = query.area && isRajshahiArea(query.area) ? query.area : undefined;
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
  const feedback = query.feedback ? feedbackAlerts[query.feedback] : null;

  const where = {
    verificationStatus: activeStatus,
    ...(activeArea ? { preferredAreas: { has: activeArea } } : {}),
    ...(search
      ? {
          OR: [
            { fullName: { contains: search, mode: "insensitive" as const } },
            { username: { contains: search, mode: "insensitive" as const } },
            { institution: { contains: search, mode: "insensitive" as const } },
            { phone: { contains: search } },
            { user: { email: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const [profiles, total] = await Promise.all([
    prisma.tutorProfile.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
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
          take: 4,
          select: {
            id: true,
            documentType: true,
            mimeType: true,
            originalFilename: true,
            sizeBytes: true,
            uploadedAt: true,
          },
        },
      },
    }),
    prisma.tutorProfile.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const filterSuffix = `${activeArea ? `&area=${encodeURIComponent(activeArea)}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`;

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> টিউটর পরিচয় যাচাই</p>
            <h1 className="form-title">টিউটর ভেরিফিকেশন কিউ</h1>
            <p className="form-subtitle">প্রমাণপত্র শুধুমাত্র যাচাইয়ের জন্য। অনুমোদনের আগে আইডি কার্ড ও লাইভ সেলফি মিলিয়ে দেখুন।</p>
          </div>
          <AdminNav active="verifications" reviewerEmail={reviewer.email} />
        </div>

        {feedback && (
          <div role="status" className={`alert ${feedback.tone}`}>
            <strong>{feedback.text}</strong>
          </div>
        )}

        <nav className="checkbox-grid" style={{ marginBottom: 16 }} aria-label="ভেরিফিকেশন অবস্থা ফিল্টার">
          {statusTabs.map((tab) => (
            <Link
              key={tab.status}
              href={`/admin/verifications?status=${tab.status}${filterSuffix}`}
              className={tab.status === activeStatus ? "button button-primary" : "button button-secondary"}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <form method="GET" action="/admin/verifications" className="form-card" style={{ padding: 16, marginBottom: 20 }}>
          <input type="hidden" name="status" value={activeStatus} />
          <div className="field-grid" style={{ gridTemplateColumns: "2fr 1fr auto", alignItems: "end" }}>
            <div className="field">
              <label htmlFor="ver-search">খুঁজুন (নাম, ইউজারনেম, প্রতিষ্ঠান, ইমেইল)</label>
              <input id="ver-search" className="control" name="q" defaultValue={search} placeholder="যেমন: rahim অথবা RUET" />
            </div>
            <div className="field">
              <label htmlFor="ver-area">এলাকা</label>
              <select id="ver-area" className="control" name="area" defaultValue={activeArea ?? ""}>
                <option value="">সব এলাকা</option>
                {rajshahiAreas.map((item) => (
                  <option key={item} value={item}>{rajshahiAreaLabels[item]}</option>
                ))}
              </select>
            </div>
            <button className="button button-primary" type="submit">ফিল্টার করুন</button>
          </div>
        </form>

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
                    <span className="status-badge">{verificationStatusLabels[profile.verificationStatus]}</span>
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
                    <dt>জমা দেওয়া নথি ও লাইভ সেলফি (অডিটেড প্রাইভেট স্টোরেজ)</dt>
                    <dd>
                      {profile.documents.length === 0 ? (
                        "কোনো নথি নেই"
                      ) : (
                        <div className="checkbox-grid" style={{ gap: 16, alignItems: "flex-start" }}>
                          {profile.documents.map((doc) => {
                            const isImage = doc.mimeType.startsWith("image/");
                            const label =
                              doc.documentType === "LIVE_SELFIE"
                                ? "লাইভ ক্যামেরা সেলফি"
                                : doc.documentType === "STUDENT_ID"
                                  ? "স্টুডেন্ট আইডি কার্ড"
                                  : doc.documentType;
                            return (
                              <div key={doc.id} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 10, background: "#f8fafc" }}>
                                <p style={{ margin: "0 0 8px", fontSize: 12, fontWeight: 700 }}>{label}</p>
                                {isImage && (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={`/api/admin/verification/${doc.id}`}
                                    alt={label}
                                    style={{ width: 180, height: 140, objectFit: "cover", borderRadius: 8, display: "block", marginBottom: 8 }}
                                  />
                                )}
                                <a
                                  href={`/api/admin/verification/${doc.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="button button-secondary"
                                  style={{ minHeight: 34, padding: "4px 10px", fontSize: 12 }}
                                >
                                  <FileText size={14} aria-hidden="true" />
                                  পূর্ণ নথি দেখুন ({Math.ceil(doc.sizeBytes / 1024)} KB)
                                </a>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </dd>
                  </div>
                </dl>

                {(profile.verificationStatus === "PENDING" || profile.verificationStatus === "NEEDS_RESUBMISSION" || profile.verificationStatus === "APPROVED" || profile.verificationStatus === "SUSPENDED") && (
                  <div className="request-card-footer">
                    <form action={reviewTutorVerification} style={{ width: "100%", display: "grid", gap: 10 }}>
                      <input type="hidden" name="profileId" value={profile.id} />
                      <input
                        className="control"
                        name="verificationNote"
                        maxLength={400}
                        placeholder="মন্তব্য (বাতিল, পুনরায় জমা বা স্থগিতের ক্ষেত্রে কারণ লেখা বাধ্যতামূলক)"
                        defaultValue={profile.verificationNote ?? ""}
                      />
                      <div className="request-actions">
                        {(profile.verificationStatus === "PENDING" || profile.verificationStatus === "NEEDS_RESUBMISSION" || profile.verificationStatus === "SUSPENDED") && (
                          <button className="button button-primary" name="targetStatus" value="APPROVED" type="submit">
                            <BadgeCheck size={16} aria-hidden="true" /> অনুমোদন করুন
                          </button>
                        )}
                        {profile.verificationStatus === "PENDING" && (
                          <button className="button button-secondary" name="targetStatus" value="NEEDS_RESUBMISSION" type="submit">
                            পুনরায় জমা দিতে বলুন
                          </button>
                        )}
                        {(profile.verificationStatus === "PENDING" || profile.verificationStatus === "NEEDS_RESUBMISSION") && (
                          <button className="button button-secondary" name="targetStatus" value="REJECTED" type="submit">
                            বাতিল করুন
                          </button>
                        )}
                        {profile.verificationStatus === "APPROVED" && (
                          <button className="button button-secondary" name="targetStatus" value="SUSPENDED" type="submit">
                            স্থগিত করুন
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        <nav className="pagination" aria-label="ভেরিফিকেশন পৃষ্ঠা">
          {currentPage > 1 && <Link className="button button-secondary" href={`/admin/verifications?status=${activeStatus}&page=${currentPage - 1}${filterSuffix}`}>আগের পৃষ্ঠা</Link>}
          <span>পৃষ্ঠা {currentPage} / {totalPages} ({total}টি)</span>
          {currentPage < totalPages && <Link className="button button-secondary" href={`/admin/verifications?status=${activeStatus}&page=${currentPage + 1}${filterSuffix}`}>পরের পৃষ্ঠা</Link>}
        </nav>
      </div>
    </main>
  );
}
