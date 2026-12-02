import type { Metadata } from "next";
import Link from "next/link";
import { Phone, ShieldCheck } from "lucide-react";
import { adminSignOut, markGuardianContacted } from "@/app/admin/actions";
import { getPrisma } from "@/lib/prisma";
import { requireRequestReviewer } from "@/lib/require-request-reviewer";
import { rajshahiAreaLabels } from "@/lib/areas";

export const metadata: Metadata = { title: "অভিভাবকের অনুরোধ" };
export const dynamic = "force-dynamic";

const pageSize = 20;

export default async function AdminRequestsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const reviewer = await requireRequestReviewer();
  const prisma = getPrisma();
  const query = await searchParams;
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;
  const where = { status: "PENDING_REVIEW" as const };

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
            <p className="form-subtitle">ফোন নম্বর ব্যক্তিগত। অনুরোধের প্রয়োজন ছাড়া এটি ব্যবহার বা শেয়ার করবেন না।</p>
          </div>
          <div className="admin-account">
            <span>{reviewer.email}</span>
            <form action={adminSignOut}><button className="button button-secondary">সাইন আউট</button></form>
          </div>
        </div>

        {requests.length === 0 ? (
          <section className="form-card empty-state">
            <h2>নতুন অনুরোধ নেই</h2>
            <p>অভিভাবকের নতুন অনুরোধ এখানে দেখা যাবে।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {requests.map((request) => (
              <article className="admin-request-card" key={request.id}>
                <div className="request-card-heading">
                  <div>
                    <span className="status-badge">পর্যালোচনার অপেক্ষায়</span>
                    <h2>{request.classLevel} · {rajshahiAreaLabels[request.area as keyof typeof rajshahiAreaLabels] ?? request.area}</h2>
                    <p className="request-reference">রেফারেন্স: {request.referenceCode}</p>
                  </div>
                  <time dateTime={request.createdAt.toISOString()}>{request.createdAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}</time>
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
                    <span className="help-text">ফোনে কথা বলার পর যোগাযোগ সম্পন্ন হিসেবে চিহ্নিত করুন।</span>
                  )}
                  <div className="request-actions">
                    <a className="button button-primary" href={`tel:${request.contactPhone}`}><Phone size={16} aria-hidden="true" /> ফোন করুন</a>
                    {!request.adminContactedAt && (
                      <form action={markGuardianContacted}>
                        <input type="hidden" name="requestId" value={request.id} />
                        <button className="button button-secondary">যোগাযোগ হয়েছে</button>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <nav className="pagination" aria-label="অনুরোধের পৃষ্ঠা">
          {currentPage > 1 && <Link className="button button-secondary" href={`/admin/requests?page=${currentPage - 1}`}>আগের পৃষ্ঠা</Link>}
          <span>পৃষ্ঠা {currentPage} / {totalPages}</span>
          {currentPage < totalPages && <Link className="button button-secondary" href={`/admin/requests?page=${currentPage + 1}`}>পরের পৃষ্ঠা</Link>}
        </nav>
      </div>
    </main>
  );
}
