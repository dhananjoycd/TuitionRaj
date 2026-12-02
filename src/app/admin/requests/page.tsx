import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, MessageSquareWarning, Phone, ShieldCheck, XCircle } from "lucide-react";
import { GuardianRequestStatus } from "@/generated/prisma/client";
import { adminSignOut, markGuardianContacted, moderateGuardianRequest } from "@/app/admin/actions";
import { getPrisma } from "@/lib/prisma";
import { requireRequestReviewer } from "@/lib/require-request-reviewer";
import { getAreaLabel } from "@/lib/areas";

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

const statusLabels: Record<GuardianRequestStatus, string> = {
  PENDING_REVIEW: "পর্যালোচনার অপেক্ষায়",
  PUBLISHED: "প্রকাশিত",
  CLARIFICATION_REQUESTED: "তথ্য প্রয়োজন",
  REJECTED: "বাতিল",
  CLOSED: "বন্ধ",
};

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; status?: string }>;
}) {
  const reviewer = await requireRequestReviewer();
  const prisma = getPrisma();
  const query = await searchParams;

  const requestedStatus = query.status as GuardianRequestStatus | undefined;
  const activeStatus: GuardianRequestStatus =
    requestedStatus && Object.values(GuardianRequestStatus).includes(requestedStatus)
      ? requestedStatus
      : "PENDING_REVIEW";

  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
  const where = { status: activeStatus };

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
        classLevel: true,
        curriculum: true,
        subjects: true,
        area: true,
        scheduleDays: true,
        scheduleDetails: true,
        budgetRange: true,
        additionalNotes: true,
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

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> অনুমতিপ্রাপ্ত অনুরোধ পর্যালোচনা</p>
            <h1 className="form-title">অভিভাবকের অনুরোধ</h1>
            <p className="form-subtitle">ফোন নম্বর ব্যক্তিগত। যাচাই শেষে &ldquo;প্রকাশ করুন&rdquo; চাপলে টিউশনটি লাইভ বোর্ডে দেখাবে (ফোন নম্বর গোপন থাকবে)।</p>
          </div>
          <div className="admin-account">
            <Link className="button button-secondary" href="/admin/verifications">ভেরিফিকেশন</Link>
            <Link className="button button-secondary" href="/admin/payments">পেমেন্ট</Link>
            <Link className="button button-secondary" href="/admin/applications">আবেদন</Link>
            <span>{reviewer.email}</span>
            <form action={adminSignOut}><button className="button button-secondary">সাইন আউট</button></form>
          </div>
        </div>

        <nav className="checkbox-grid" style={{ marginBottom: 20 }} aria-label="অনুরোধের অবস্থা ফিল্টার">
          {statusTabs.map((tab) => {
            const active = tab.status === activeStatus;
            return (
              <Link
                key={tab.status}
                href={`/admin/requests?status=${tab.status}`}
                className={active ? "button button-primary" : "button button-secondary"}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        {requests.length === 0 ? (
          <section className="form-card empty-state">
            <h2>এই তালিকায় কোনো অনুরোধ নেই</h2>
            <p>অবস্থা অনুযায়ী অভিভাবকের অনুরোধ এখানে দেখা যাবে।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {requests.map((request) => (
              <article className="admin-request-card" key={request.id}>
                <div className="request-card-heading">
                  <div>
                    <span className="status-badge">{statusLabels[request.status]}</span>
                    <h2>{request.classLevel} · {getAreaLabel(request.area)}</h2>
                    <p className="request-reference">রেফারেন্স: {request.referenceCode}</p>
                  </div>
                  <time dateTime={request.createdAt.toISOString()}>
                    {request.createdAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
                  </time>
                </div>
                <dl className="admin-request-details">
                  <div><dt>অভিভাবক</dt><dd>{request.guardianName || "নাম দেওয়া হয়নি"}</dd></div>
                  <div><dt>ফোন</dt><dd><a className="phone-link" href={`tel:${request.contactPhone}`}><Phone size={16} aria-hidden="true" />{request.contactPhone}</a></dd></div>
                  <div><dt>বিষয়</dt><dd>{request.subjects.join(", ")}</dd></div>
                  <div><dt>কারিকুলাম</dt><dd>{request.curriculum || "উল্লেখ নেই"}</dd></div>
                  <div><dt>সুবিধার দিন</dt><dd>{request.scheduleDays.join(", ")}</dd></div>
                  <div><dt>সময়</dt><dd>{request.scheduleDetails || "আলোচনা সাপেক্ষে"}</dd></div>
                  <div><dt>মাসিক বাজেট</dt><dd>{request.budgetRange || "উল্লেখ নেই"}</dd></div>
                  {request.additionalNotes && <div className="detail-wide"><dt>অতিরিক্ত তথ্য</dt><dd>{request.additionalNotes}</dd></div>}
                </dl>
                <div className="request-card-footer">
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
                        <button className="button button-secondary">যোগাযোগ হয়েছে</button>
                      </form>
                    )}
                    {(request.status === "PENDING_REVIEW" || request.status === "CLARIFICATION_REQUESTED" || request.status === "CLOSED") && (
                      <form action={moderateGuardianRequest}>
                        <input type="hidden" name="requestId" value={request.id} />
                        <input type="hidden" name="targetStatus" value="PUBLISHED" />
                        <button className="button button-primary">
                          <CheckCircle2 size={16} aria-hidden="true" /> প্রকাশ করুন
                        </button>
                      </form>
                    )}
                    {request.status === "PENDING_REVIEW" && (
                      <form action={moderateGuardianRequest}>
                        <input type="hidden" name="requestId" value={request.id} />
                        <input type="hidden" name="targetStatus" value="CLARIFICATION_REQUESTED" />
                        <button className="button button-secondary">
                          <MessageSquareWarning size={16} aria-hidden="true" /> তথ্য প্রয়োজন
                        </button>
                      </form>
                    )}
                    {(request.status === "PENDING_REVIEW" || request.status === "CLARIFICATION_REQUESTED") && (
                      <form action={moderateGuardianRequest}>
                        <input type="hidden" name="requestId" value={request.id} />
                        <input type="hidden" name="targetStatus" value="REJECTED" />
                        <button className="button button-secondary">
                          <XCircle size={16} aria-hidden="true" /> বাতিল করুন
                        </button>
                      </form>
                    )}
                    {request.status === "PUBLISHED" && (
                      <form action={moderateGuardianRequest}>
                        <input type="hidden" name="requestId" value={request.id} />
                        <input type="hidden" name="targetStatus" value="CLOSED" />
                        <button className="button button-secondary">টিউশন বন্ধ করুন</button>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <nav className="pagination" aria-label="অনুরোধের পৃষ্ঠা">
          {currentPage > 1 && <Link className="button button-secondary" href={`/admin/requests?status=${activeStatus}&page=${currentPage - 1}`}>আগের পৃষ্ঠা</Link>}
          <span>পৃষ্ঠা {currentPage} / {totalPages}</span>
          {currentPage < totalPages && <Link className="button button-secondary" href={`/admin/requests?status=${activeStatus}&page=${currentPage + 1}`}>পরের পৃষ্ঠা</Link>}
        </nav>
      </div>
    </main>
  );
}
