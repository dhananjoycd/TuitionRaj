import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MessageSquareWarning, Phone, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import { GuardianRequestStatus } from "@/generated/prisma/client";
import { markGuardianContacted, moderateGuardianRequest, retryTelegramBroadcast } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin-nav";
import { getAreaLabel, isRajshahiArea, rajshahiAreaLabels, rajshahiAreas } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";
import { requireRequestReviewer } from "@/lib/require-request-reviewer";
import { guardianRequestStatusLabels, telegramDeliveryLabels } from "@/lib/status-labels";
import { getApplicationCreditCost } from "@/lib/wallet/ledger";

export const metadata: Metadata = { title: "অভিভাবকের অনুরোধ ও মডারেশন" };
export const dynamic = "force-dynamic";

const pageSize = 20;

const statusTabs: Array<{ status: GuardianRequestStatus; label: string }> = [
  { status: "PENDING_REVIEW", label: "পর্যালোচনার অপেক্ষায়" },
  { status: "PUBLISHED", label: "প্রকাশিত (লাইভ)" },
  { status: "CLARIFICATION_REQUESTED", label: "তথ্য প্রয়োজন" },
  { status: "REJECTED", label: "বাতিল" },
  { status: "CLOSED", label: "বন্ধ" },
];

const feedbackAlerts: Record<string, { tone: string; text: string }> = {
  updated: { tone: "alert-success", text: "অনুরোধের অবস্থা সফলভাবে হালনাগাদ হয়েছে।" },
  contacted: { tone: "alert-success", text: "ফোনে যোগাযোগের তথ্য নথিভুক্ত হয়েছে।" },
  telegram_sent: { tone: "alert-success", text: "টেলিগ্রাম চ্যানেলে পোস্টটি সফলভাবে পাঠানো হয়েছে।" },
  telegram_failed: { tone: "alert-error", text: "টেলিগ্রাম ডেলিভারি ব্যর্থ হয়েছে। এনভায়রনমেন্ট কনফিগারেশন বা নেটওয়ার্ক যাচাই করুন।" },
  note_required: { tone: "alert-error", text: "বাতিল বা তথ্য চাওয়ার ক্ষেত্রে কারণ/মন্তব্য লেখা বাধ্যতামূলক।" },
  already_processed: { tone: "alert-error", text: "এই অনুরোধটি ইতিমধ্যে প্রক্রিয়াজাত করা হয়েছে অথবা অবস্থা পরিবর্তন অনুমোদিত নয়।" },
  invalid: { tone: "alert-error", text: "অনুরোধের তথ্য সঠিক নয়।" },
};

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string; q?: string; area?: string; feedback?: string }>;
}) {
  const reviewer = await requireRequestReviewer();
  const prisma = getPrisma();
  const query = await searchParams;
  const defaultCreditCost = getApplicationCreditCost();

  const requestedStatus = query.status as GuardianRequestStatus | undefined;
  const activeStatus: GuardianRequestStatus =
    requestedStatus && Object.values(GuardianRequestStatus).includes(requestedStatus)
      ? requestedStatus
      : "PENDING_REVIEW";

  const search = query.q?.trim() ?? "";
  const activeArea = query.area && isRajshahiArea(query.area) ? query.area : undefined;
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
  const feedback = query.feedback ? feedbackAlerts[query.feedback] : null;

  const where = {
    status: activeStatus,
    ...(activeArea ? { area: activeArea } : {}),
    ...(search
      ? {
          OR: [
            { referenceCode: { contains: search, mode: "insensitive" as const } },
            { classLevel: { contains: search, mode: "insensitive" as const } },
            { guardianName: { contains: search, mode: "insensitive" as const } },
            { contactPhone: { contains: search } },
          ],
        }
      : {}),
  };

  const [requests, total] = await Promise.all([
    prisma.guardianRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        referenceCode: true,
        guardianName: true,
        contactPhone: true,
        exactAddress: true,
        classLevel: true,
        curriculum: true,
        subjects: true,
        area: true,
        scheduleDays: true,
        scheduleDetails: true,
        budgetRange: true,
        additionalNotes: true,
        requestedTutorUsername: true,
        creditCost: true,
        moderationNote: true,
        guardianEditNote: true,
        telegramDeliveryStatus: true,
        telegramLastError: true,
        status: true,
        adminContactedAt: true,
        createdAt: true,
      },
    }),
    prisma.guardianRequest.count({ where }),
  ]);

  if (requests.length > 0) {
    await prisma.adminAuditLog.createMany({
      data: requests.map((request) => ({
        actorId: reviewer.id,
        action: "VIEW_GUARDIAN_REQUEST_PRIVATE_DATA",
        resourceType: "GUARDIAN_REQUEST",
        resourceId: request.id,
      })),
    });
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const filterSuffix = `${activeArea ? `&area=${encodeURIComponent(activeArea)}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`;

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> অনুমতিপ্রাপ্ত অনুরোধ পর্যালোচনা</p>
            <h1 className="form-title">অভিভাবকের অনুরোধ</h1>
            <p className="form-subtitle">ফোন নম্বর ও ঠিকানা ব্যক্তিগত। যাচাই শেষে প্রকাশ করলে লাইভ বোর্ড ও টেলিগ্রামে যাবে।</p>
          </div>
          <AdminNav active="requests" reviewerEmail={reviewer.email} />
        </div>

        {feedback && (
          <div role="status" className={`alert ${feedback.tone}`}>
            <strong>{feedback.text}</strong>
          </div>
        )}

        <nav className="checkbox-grid" style={{ marginBottom: 16 }} aria-label="অনুরোধের অবস্থা ফিল্টার">
          {statusTabs.map((tab) => {
            const active = tab.status === activeStatus;
            return (
              <Link
                key={tab.status}
                href={`/admin/requests?status=${tab.status}${filterSuffix}`}
                className={active ? "button button-primary" : "button button-secondary"}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <form method="GET" action="/admin/requests" className="form-card" style={{ padding: 16, marginBottom: 20 }}>
          <input type="hidden" name="status" value={activeStatus} />
          <div className="field-grid" style={{ gridTemplateColumns: "2fr 1fr auto", alignItems: "end" }}>
            <div className="field">
              <label htmlFor="req-search">খুঁজুন (কোড, ফোন, শ্রেণি বা নাম)</label>
              <input id="req-search" className="control" name="q" defaultValue={search} placeholder="যেমন: TR-8492 অথবা 017..." />
            </div>
            <div className="field">
              <label htmlFor="req-area">এলাকা</label>
              <select id="req-area" className="control" name="area" defaultValue={activeArea ?? ""}>
                <option value="">সব এলাকা</option>
                {rajshahiAreas.map((item) => (
                  <option key={item} value={item}>{rajshahiAreaLabels[item]}</option>
                ))}
              </select>
            </div>
            <button className="button button-primary" type="submit">ফিল্টার করুন</button>
          </div>
        </form>

        {requests.length === 0 ? (
          <section className="form-card empty-state">
            <h2>এই তালিকায় কোনো অনুরোধ নেই</h2>
            <p>ফিল্টার পরিবর্তন করে বা অন্য ট্যাবে অনুরোধ দেখতে পারেন।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {requests.map((request) => {
              const statusMeta = guardianRequestStatusLabels[request.status];
              const tgMeta = telegramDeliveryLabels[request.telegramDeliveryStatus];
              return (
                <article className="admin-request-card" key={request.id}>
                  <div className="request-card-heading">
                    <div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                        <span className="status-badge">{statusMeta.label}</span>
                        {request.status === "PUBLISHED" && (
                          <span className="status-badge" style={{ background: "#f1f5f9", color: "#0f172a" }}>
                            {tgMeta.label}{request.telegramLastError ? ` (${request.telegramLastError})` : ""}
                          </span>
                        )}
                      </div>
                      <h2>{request.classLevel} · {getAreaLabel(request.area)}</h2>
                      <p className="request-reference">
                        রেফারেন্স: {request.referenceCode}
                        {request.requestedTutorUsername ? ` · অনুরোধকৃত টিউটর: @${request.requestedTutorUsername}` : ""}
                      </p>
                    </div>
                    <time dateTime={request.createdAt.toISOString()}>
                      {request.createdAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
                    </time>
                  </div>

                  <dl className="admin-request-details">
                    <div><dt>অভিভাবক</dt><dd>{request.guardianName || "নাম দেওয়া হয়নি"}</dd></div>
                    <div><dt>ফোন</dt><dd><a className="phone-link" href={`tel:${request.contactPhone}`}><Phone size={16} aria-hidden="true" />{request.contactPhone}</a></dd></div>
                    <div><dt>আবেদন ক্রেডিট</dt><dd>{request.creditCost ?? defaultCreditCost} ক্রেডিট</dd></div>
                    <div><dt>বিষয়</dt><dd>{request.subjects.join(", ")}</dd></div>
                    <div><dt>কারিকুলাম</dt><dd>{request.curriculum || "উল্লেখ নেই"}</dd></div>
                    <div><dt>সুবিধার দিন</dt><dd>{request.scheduleDays.join(", ")}</dd></div>
                    <div><dt>সময়</dt><dd>{request.scheduleDetails || "আলোচনা সাপেক্ষে"}</dd></div>
                    <div><dt>মাসিক বাজেট</dt><dd>{request.budgetRange || "উল্লেখ নেই"}</dd></div>
                    {request.exactAddress && <div className="detail-wide"><dt>সুনির্দিষ্ট ঠিকানা (গোপন)</dt><dd>{request.exactAddress}</dd></div>}
                    {request.additionalNotes && <div className="detail-wide"><dt>অতিরিক্ত তথ্য</dt><dd>{request.additionalNotes}</dd></div>}
                    {request.moderationNote && <div className="detail-wide"><dt>মডারেশন নোট</dt><dd>{request.moderationNote}</dd></div>}
                    {request.guardianEditNote && <div className="detail-wide"><dt>অভিভাবকের সংশোধন নোট</dt><dd>{request.guardianEditNote}</dd></div>}
                  </dl>

                  <div className="request-card-footer" style={{ flexDirection: "column", alignItems: "stretch", gap: 12 }}>
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                      {request.adminContactedAt ? (
                        <p className="contacted-note">ফোনে যোগাযোগ করা হয়েছে: {request.adminContactedAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}</p>
                      ) : (
                        <span className="help-text">ফোনে কথা বলার পর যোগাযোগ ও মডারেশন অবস্থা হালনাগাদ করুন।</span>
                      )}

                      <div className="request-actions">
                        <a className="button button-secondary" href={`tel:${request.contactPhone}`}>
                          <Phone size={16} aria-hidden="true" /> ফোন করুন
                        </a>
                        {!request.adminContactedAt && (request.status === "PENDING_REVIEW" || request.status === "CLARIFICATION_REQUESTED") && (
                          <form action={markGuardianContacted}>
                            <input type="hidden" name="requestId" value={request.id} />
                            <button className="button button-secondary" type="submit">যোগাযোগ হয়েছে</button>
                          </form>
                        )}
                        {request.status === "PUBLISHED" && request.telegramDeliveryStatus !== "SENT" && (
                          <form action={retryTelegramBroadcast}>
                            <input type="hidden" name="requestId" value={request.id} />
                            <button className="button button-secondary" type="submit">
                              <RefreshCw size={16} aria-hidden="true" /> টেলিগ্রাম পুনরায় পাঠান
                            </button>
                          </form>
                        )}
                      </div>
                    </div>

                    <form action={moderateGuardianRequest} style={{ display: "grid", gap: 10, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                      <input type="hidden" name="requestId" value={request.id} />
                      <div className="field-grid" style={{ gridTemplateColumns: "2fr 1fr" }}>
                        <input
                          className="control"
                          name="moderationNote"
                          maxLength={400}
                          placeholder="মডারেশন মন্তব্য (বাতিল বা তথ্য চাওয়ার ক্ষেত্রে বাধ্যতামূলক)"
                          defaultValue={request.moderationNote ?? ""}
                        />
                        <input
                          className="control"
                          name="creditCost"
                          type="number"
                          min={0}
                          max={1000}
                          defaultValue={request.creditCost ?? defaultCreditCost}
                          placeholder="ক্রেডিট খরচ"
                        />
                      </div>
                      <div className="request-actions">
                        {(request.status === "PENDING_REVIEW" || request.status === "CLARIFICATION_REQUESTED" || request.status === "CLOSED") && (
                          <button className="button button-primary" name="targetStatus" value="PUBLISHED" type="submit">
                            <CheckCircle2 size={16} aria-hidden="true" /> প্রকাশ করুন
                          </button>
                        )}
                        {request.status === "PENDING_REVIEW" && (
                          <button className="button button-secondary" name="targetStatus" value="CLARIFICATION_REQUESTED" type="submit">
                            <MessageSquareWarning size={16} aria-hidden="true" /> তথ্য প্রয়োজন
                          </button>
                        )}
                        {(request.status === "PENDING_REVIEW" || request.status === "CLARIFICATION_REQUESTED") && (
                          <button className="button button-secondary" name="targetStatus" value="REJECTED" type="submit">
                            <XCircle size={16} aria-hidden="true" /> বাতিল করুন
                          </button>
                        )}
                        {request.status === "PUBLISHED" && (
                          <button className="button button-secondary" name="targetStatus" value="CLOSED" type="submit">
                            টিউশন বন্ধ করুন (সংরক্ষিত ক্রেডিট ফেরত)
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <nav className="pagination" aria-label="অনুরোধের পৃষ্ঠা">
          {currentPage > 1 && <Link className="button button-secondary" href={`/admin/requests?status=${activeStatus}&page=${currentPage - 1}${filterSuffix}`}>আগের পৃষ্ঠা</Link>}
          <span>পৃষ্ঠা {currentPage} / {totalPages} ({total}টি)</span>
          {currentPage < totalPages && <Link className="button button-secondary" href={`/admin/requests?status=${activeStatus}&page=${currentPage + 1}${filterSuffix}`}>পরের পৃষ্ঠা</Link>}
        </nav>
      </div>
    </main>
  );
}
