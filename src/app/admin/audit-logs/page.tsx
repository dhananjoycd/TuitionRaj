import type { Metadata } from "next";
import Link from "next/link";
import { History, ShieldCheck } from "lucide-react";
import { AdminNav } from "@/components/admin-nav";
import { getPrisma } from "@/lib/prisma";
import { requireAnyAdmin } from "@/lib/require-any-admin";

export const metadata: Metadata = { title: "অ্যাডমিন অডিট লগ" };
export const dynamic = "force-dynamic";

const pageSize = 30;

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string; resourceType?: string; page?: string }>;
}) {
  const admin = await requireAnyAdmin();
  const prisma = getPrisma();
  const query = await searchParams;

  const search = query.q?.trim() ?? "";
  const actionFilter = query.action?.trim() ?? "";
  const resourceTypeFilter = query.resourceType?.trim() ?? "";
  const requestedPage = Number.parseInt(query.page ?? "1", 10);
  const currentPage = Number.isSafeInteger(requestedPage) ? Math.max(1, requestedPage) : 1;

  const where = {
    ...(actionFilter ? { action: { contains: actionFilter, mode: "insensitive" as const } } : {}),
    ...(resourceTypeFilter ? { resourceType: resourceTypeFilter } : {}),
    ...(search
      ? {
          OR: [
            { resourceId: { contains: search, mode: "insensitive" as const } },
            { action: { contains: search, mode: "insensitive" as const } },
            { details: { contains: search, mode: "insensitive" as const } },
            { user: { email: { contains: search, mode: "insensitive" as const } } },
          ],
        }
      : {}),
  };

  const [logs, total] = await Promise.all([
    prisma.adminAuditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        action: true,
        resourceType: true,
        resourceId: true,
        details: true,
        createdAt: true,
        user: { select: { email: true } },
      },
    }),
    prisma.adminAuditLog.count({ where }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const filterSuffix = `${search ? `&q=${encodeURIComponent(search)}` : ""}${actionFilter ? `&action=${encodeURIComponent(actionFilter)}` : ""}${resourceTypeFilter ? `&resourceType=${encodeURIComponent(resourceTypeFilter)}` : ""}`;

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> নিরাপত্তা ও জবাবদিহিতা</p>
            <h1 className="form-title">অ্যাডমিন অডিট লগ</h1>
            <p className="form-subtitle">কে কখন কোন অনুরোধ, ভেরিফিকেশন, পেমেন্ট বা কন্টাক্ট আনলক করেছেন তার অপরিবর্তনীয় রেকর্ড।</p>
          </div>
          <AdminNav active="audit-logs" reviewerEmail={admin.email} />
        </div>

        <form method="GET" action="/admin/audit-logs" className="form-card" style={{ padding: 16, marginBottom: 20 }}>
          <div className="field-grid" style={{ gridTemplateColumns: "2fr 1fr 1fr auto", alignItems: "end" }}>
            <div className="field">
              <label htmlFor="audit-search">খুঁজুন (অ্যাডমিন ইমেইল, রিসোর্স আইডি, বিবরণ)</label>
              <input id="audit-search" className="control" name="q" defaultValue={search} placeholder="যেমন: UNLOCK বা admin@..." />
            </div>
            <div className="field">
              <label htmlFor="audit-action">অ্যাকশন</label>
              <input id="audit-action" className="control" name="action" defaultValue={actionFilter} placeholder="যেমন: PAYMENT" />
            </div>
            <div className="field">
              <label htmlFor="audit-resource">রিসোর্সের ধরন</label>
              <select id="audit-resource" className="control" name="resourceType" defaultValue={resourceTypeFilter}>
                <option value="">সব ধরন</option>
                <option value="GUARDIAN_REQUEST">GUARDIAN_REQUEST</option>
                <option value="TUTOR_PROFILE">TUTOR_PROFILE</option>
                <option value="TUTOR_VERIFICATION_DOCUMENT">TUTOR_VERIFICATION_DOCUMENT</option>
                <option value="PAYMENT_SUBMISSION">PAYMENT_SUBMISSION</option>
                <option value="TUITION_APPLICATION">TUITION_APPLICATION</option>
                <option value="SYSTEM_STORAGE">SYSTEM_STORAGE</option>
                <option value="USER">USER</option>
              </select>
            </div>
            <button className="button button-primary" type="submit">ফিল্টার</button>
          </div>
        </form>

        {logs.length === 0 ? (
          <section className="form-card empty-state">
            <h2>কোনো অডিট লগ পাওয়া যায়নি</h2>
            <p>ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {logs.map((entry) => (
              <article className="admin-request-card" key={entry.id} style={{ padding: 16 }}>
                <div className="request-card-heading" style={{ paddingBottom: 10 }}>
                  <div>
                    <span className="status-badge">
                      <History size={13} style={{ marginRight: 5 }} aria-hidden="true" />
                      {entry.action}
                    </span>
                    <p className="request-reference" style={{ marginTop: 6 }}>
                      অভিনেতা: <strong>{entry.user.email}</strong> · রিসোর্স: <code>{entry.resourceType}</code> (<code>{entry.resourceId}</code>)
                    </p>
                  </div>
                  <time dateTime={entry.createdAt.toISOString()}>
                    {entry.createdAt.toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Dhaka" })}
                  </time>
                </div>
                {entry.details && (
                  <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--muted)" }}>
                    <strong>বিবরণ:</strong> {entry.details}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}

        <nav className="pagination" aria-label="অডিট লগ পৃষ্ঠা">
          {currentPage > 1 && <Link className="button button-secondary" href={`/admin/audit-logs?page=${currentPage - 1}${filterSuffix}`}>আগের পৃষ্ঠা</Link>}
          <span>পৃষ্ঠা {currentPage} / {totalPages} ({total}টি)</span>
          {currentPage < totalPages && <Link className="button button-secondary" href={`/admin/audit-logs?page=${currentPage + 1}${filterSuffix}`}>পরের পৃষ্ঠা</Link>}
        </nav>
      </div>
    </main>
  );
}
