import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Unlock } from "lucide-react";
import { ApplicationStatus } from "@/generated/prisma/client";
import { reviewTuitionApplication, unlockGuardianContactByAdmin } from "@/app/admin/applications/actions";
import { AdminNav } from "@/components/admin-nav";
import { getAreaLabel, isRajshahiArea, rajshahiAreaLabels, rajshahiAreas } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/require-admin-permission";
import { adminApplicationStatusLabels } from "@/lib/status-labels";

export const metadata: Metadata = { title: "টিউশন আবেদন পর্যালোচনা" };
export const dynamic = "force-dynamic";

const pageSize = 20;

const statusTabs: Array<{ status: ApplicationStatus | "ALL"; label: string }> = [
  { status: "ALL", label: "সব আবেদন" },
  { status: "APPLIED", label: "নতুন আবেদন" },
  { status: "UNDER_REVIEW", label: "পর্যালোচনাধীন" },
  { status: "SELECTED", label: "নির্বাচিত" },
  { status: "REJECTED", label: "বাতিল" },
  { status: "TUITION_CANCELLED", label: "অটো-রিলিজড" },
  { status: "TUTOR_WITHDRAWN", label: "টিউটর প্রত্যাহার" },
];

const feedbackAlerts: Record<string, { tone: string; text: string }> = {
  under_review: { tone: "alert-success", text: "আবেদনটি পর্যালোচনাধীন (শর্টলিস্ট) হিসেবে চিহ্নিত হয়েছে।" },
  selected: { tone: "alert-success", text: "টিউটর চূড়ান্তভাবে নির্বাচিত হয়েছে, ক্রেডিট ক্যাপচার ও অন্যান্য আবেদন স্বয়ংক্রিয়ভাবে রিলিজ হয়েছে।" },
  rejected: { tone: "alert-success", text: "আবেদনটি বাতিল হয়েছে ও সংরক্ষিত ক্রেডিট ফেরত দেওয়া হয়েছে।" },
  contact_unlocked: { tone: "alert-success", text: "টিউটরের জন্য অভিভাবকের যোগাযোগ তথ্য আনলক করা হয়েছে।" },
  note_required: { tone: "alert-error", text: "আবেদন বাতিলের ক্ষেত্রে কারণ লেখা বাধ্যতামূলক।" },
  max_selected_reached: { tone: "alert-error", text: "এই টিউশনে সর্বোচ্চ নির্বাচিত টিউটর সীমা ইতিমধ্যে পূর্ণ হয়েছে।" },
  already_processed: { tone: "alert-error", text: "এই আবেদনটি ইতিমধ্যে প্রক্রিয়াজাত করা হয়েছে।" },
  invalid: { tone: "alert-error", text: "আবেদনের তথ্য সঠিক নয়।" },
};

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; area?: string; page?: string; feedback?: string }>;
}) {
  const reviewer = await requireAdminPermission("APPLICATION_REVIEW");
  const prisma = getPrisma();
  const query = await searchParams;

  const requestedStatus = query.status as ApplicationStatus | "ALL" | undefined;
  const activeStatus: ApplicationStatus | "ALL" =
    requestedStatus &&
    (requestedStatus === "ALL" || Object.values(ApplicationStatus).includes(requestedStatus))
      ? requestedStatus
      : "ALL";

  const search = query.q?.trim() ?? "";
  const activeArea = query.area && isRajshahiArea(query.area) ? query.area : undefined;
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
  const feedback = query.feedback ? feedbackAlerts[query.feedback] : null;

  const where = {
    ...(activeStatus !== "ALL" ? { status: activeStatus } : {}),
    ...(activeArea ? { guardianRequest: { area: activeArea } } : {}),
    ...(search
      ? {
          OR: [
            { guardianRequest: { referenceCode: { contains: search, mode: "insensitive" as const } } },
            { tutorUser: { email: { contains: search, mode: "insensitive" as const } } },
            { tutorUser: { tutorProfile: { fullName: { contains: search, mode: "insensitive" as const } } } },
            { tutorUser: { tutorProfile: { username: { contains: search, mode: "insensitive" as const } } } },
          ],
        }
      : {}),
  };

  const [applications, total] = await Promise.all([
    prisma.tuitionApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        status: true,
        creditsReserved: true,
        coverNote: true,
        reviewNote: true,
        contactUnlockedAt: true,
        createdAt: true,
        guardianRequest: {
          select: { referenceCode: true, area: true, classLevel: true, subjects: true },
        },
        tutorUser: {
          select: {
            email: true,
            tutorProfile: {
              select: { fullName: true, username: true, institution: true, verificationStatus: true },
            },
          },
        },
      },
    }),
    prisma.tuitionApplication.count({ where }),
  ]);

  const canAct = (status: ApplicationStatus) =>
    status === "APPLIED" || status === "UNDER_REVIEW" || status === "SHORTLISTED";

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const filterSuffix = `${activeArea ? `&area=${encodeURIComponent(activeArea)}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`;

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> আবেদন ও নির্বাচন</p>
            <h1 className="form-title">টিউটর আবেদনসমূহ</h1>
            <p className="form-subtitle">নির্বাচনের সময় ক্রেডিট ক্যাপচার হয় এবং একই টিউশনের অন্য আবেদনকারীদের ক্রেডিট স্বয়ংক্রিয়ভাবে ফেরত যায়।</p>
          </div>
          <AdminNav active="applications" reviewerEmail={reviewer.email} />
        </div>

        {feedback && (
          <div role="status" className={`alert ${feedback.tone}`}>
            <strong>{feedback.text}</strong>
          </div>
        )}

        <nav className="checkbox-grid" style={{ marginBottom: 16 }} aria-label="আবেদন অবস্থা ফিল্টার">
          {statusTabs.map((tab) => (
            <Link
              key={tab.status}
              href={`/admin/applications?status=${tab.status}${filterSuffix}`}
              className={tab.status === activeStatus ? "button button-primary" : "button button-secondary"}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <form method="GET" action="/admin/applications" className="form-card" style={{ padding: 16, marginBottom: 20 }}>
          <input type="hidden" name="status" value={activeStatus} />
          <div className="field-grid" style={{ gridTemplateColumns: "2fr 1fr auto", alignItems: "end" }}>
            <div className="field">
              <label htmlFor="app-search">খুঁজুন (টিউশন কোড, টিউটরের নাম বা ইউজারনেম)</label>
              <input id="app-search" className="control" name="q" defaultValue={search} placeholder="যেমন: TR-8492 অথবা rahim" />
            </div>
            <div className="field">
              <label htmlFor="app-area">এলাকা</label>
              <select id="app-area" className="control" name="area" defaultValue={activeArea ?? ""}>
                <option value="">সব এলাকা</option>
                {rajshahiAreas.map((item) => (
                  <option key={item} value={item}>{rajshahiAreaLabels[item]}</option>
                ))}
              </select>
            </div>
            <button className="button button-primary" type="submit">ফিল্টার করুন</button>
          </div>
        </form>

        {applications.length === 0 ? (
          <section className="form-card empty-state">
            <h2>এই ফিল্টারে কোনো আবেদন নেই</h2>
            <p>ভেরিফাইড টিউটররা টিউশনে আবেদন করলে এখানে দেখা যাবে।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {applications.map((app) => (
              <article className="admin-request-card" key={app.id}>
                <div className="request-card-heading">
                  <div>
                    <span className="status-badge">{adminApplicationStatusLabels[app.status]}</span>
                    <h2>
                      {app.tutorUser.tutorProfile?.fullName ?? app.tutorUser.email} (@{app.tutorUser.tutorProfile?.username ?? "tutor"})
                    </h2>
                    <p className="request-reference">
                      {app.guardianRequest.referenceCode} · {app.guardianRequest.classLevel} · {getAreaLabel(app.guardianRequest.area)}
                    </p>
                  </div>
                  <time dateTime={app.createdAt.toISOString()}>
                    {app.createdAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
                  </time>
                </div>

                <dl className="admin-request-details">
                  <div><dt>প্রতিষ্ঠান</dt><dd>{app.tutorUser.tutorProfile?.institution ?? "উল্লেখ নেই"}</dd></div>
                  <div><dt>বিষয়</dt><dd>{app.guardianRequest.subjects.join(", ")}</dd></div>
                  <div><dt>সংরক্ষিত ক্রেডিট</dt><dd>{app.creditsReserved}</dd></div>
                  <div><dt>অভিভাবক যোগাযোগ</dt><dd>{app.status === "SELECTED" || app.contactUnlockedAt ? "আনলককৃত" : "লক করা"}</dd></div>
                  {app.coverNote && <div className="detail-wide"><dt>বার্তা</dt><dd>{app.coverNote}</dd></div>}
                  {app.reviewNote && <div className="detail-wide"><dt>মডারেশন নোট</dt><dd>{app.reviewNote}</dd></div>}
                </dl>

                {canAct(app.status) && (
                  <div className="request-card-footer" style={{ flexDirection: "column", alignItems: "stretch", gap: 10 }}>
                    <form action={reviewTuitionApplication} style={{ width: "100%", display: "grid", gap: 10 }}>
                      <input type="hidden" name="applicationId" value={app.id} />
                      <input
                        className="control"
                        name="reviewNote"
                        maxLength={400}
                        placeholder="মন্তব্য (বাতিল করার ক্ষেত্রে কারণ লেখা বাধ্যতামূলক)"
                      />
                      <div className="request-actions">
                        {app.status === "APPLIED" && (
                          <button className="button button-secondary" name="targetStatus" value="UNDER_REVIEW" type="submit">
                            পর্যালোচনায় / শর্টলিস্ট করুন
                          </button>
                        )}
                        <button className="button button-primary" name="targetStatus" value="SELECTED" type="submit">
                          চূড়ান্ত নির্বাচন (ক্রেডিট ক্যাপচার)
                        </button>
                        <button className="button button-secondary" name="targetStatus" value="REJECTED" type="submit">
                          বাতিল (ক্রেডিট ফেরত)
                        </button>
                      </div>
                    </form>

                    {!app.contactUnlockedAt && (
                      <form action={unlockGuardianContactByAdmin}>
                        <input type="hidden" name="applicationId" value={app.id} />
                        <button className="button button-secondary" type="submit">
                          <Unlock size={15} aria-hidden="true" /> শুধুমাত্র অভিভাবকের যোগাযোগ আনলক করুন
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        <nav className="pagination" aria-label="আবেদন পৃষ্ঠা">
          {currentPage > 1 && <Link className="button button-secondary" href={`/admin/applications?status=${activeStatus}&page=${currentPage - 1}${filterSuffix}`}>আগের পৃষ্ঠা</Link>}
          <span>পৃষ্ঠা {currentPage} / {totalPages} ({total}টি)</span>
          {currentPage < totalPages && <Link className="button button-secondary" href={`/admin/applications?status=${activeStatus}&page=${currentPage + 1}${filterSuffix}`}>পরের পৃষ্ঠা</Link>}
        </nav>
      </div>
    </main>
  );
}
