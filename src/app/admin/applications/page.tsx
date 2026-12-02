import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { ApplicationStatus } from "@/generated/prisma/client";
import { adminSignOut } from "@/app/admin/actions";
import { reviewTuitionApplication } from "@/app/admin/applications/actions";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/require-admin-permission";

export const metadata: Metadata = { title: "টিউশন আবেদন পর্যালোচনা" };
export const dynamic = "force-dynamic";

export default async function AdminApplicationsPage() {
  const reviewer = await requireAdminPermission("APPLICATION_REVIEW");
  const prisma = getPrisma();

  const applications = await prisma.tuitionApplication.findMany({
    orderBy: { createdAt: "desc" },
    take: 40,
    select: {
      id: true,
      status: true,
      creditsReserved: true,
      coverNote: true,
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
  });

  const canAct = (status: ApplicationStatus) =>
    status === "APPLIED" || status === "UNDER_REVIEW" || status === "SHORTLISTED";

  return (
    <main className="request-main">
      <div className="container">
        <div className="admin-heading">
          <div>
            <p className="eyebrow"><ShieldCheck size={16} aria-hidden="true" /> আবেদন ও নির্বাচন</p>
            <h1 className="form-title">টিউটর আবেদনসমূহ</h1>
            <p className="form-subtitle">নির্বাচন বা বাতিলের সময় সংরক্ষিত ক্রেডিট স্বয়ংক্রিয়ভাবে ক্যাপচার বা রিলিজ হয়।</p>
          </div>
          <div className="admin-account">
            <Link className="button button-secondary" href="/admin/requests">অনুরোধ</Link>
            <Link className="button button-secondary" href="/admin/verifications">ভেরিফিকেশন</Link>
            <Link className="button button-secondary" href="/admin/payments">পেমেন্ট</Link>
            <span>{reviewer.email}</span>
            <form action={adminSignOut}><button className="button button-secondary">সাইন আউট</button></form>
          </div>
        </div>

        {applications.length === 0 ? (
          <section className="form-card empty-state">
            <h2>এখনো কোনো আবেদন নেই</h2>
            <p>ভেরিফাইড টিউটররা টিউশনে আবেদন করলে এখানে দেখা যাবে।</p>
          </section>
        ) : (
          <div className="admin-request-list">
            {applications.map((app) => (
              <article className="admin-request-card" key={app.id}>
                <div className="request-card-heading">
                  <div>
                    <span className="status-badge">{app.status}</span>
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
                  <div><dt>বিষয়</dt><dd>{app.guardianRequest.subjects.join(", ")}</dd></div>
                  <div><dt>সংরক্ষিত ক্রেডিট</dt><dd>{app.creditsReserved}</dd></div>
                  {app.coverNote && <div className="detail-wide"><dt>বার্তা</dt><dd>{app.coverNote}</dd></div>}
                </dl>

                {canAct(app.status) && (
                  <div className="request-card-footer">
                    <span className="help-text">আবেদনের পরবর্তী ধাপ নির্ধারণ করুন:</span>
                    <div className="request-actions">
                      {app.status !== "SHORTLISTED" && (
                        <form action={reviewTuitionApplication}>
                          <input type="hidden" name="applicationId" value={app.id} />
                          <input type="hidden" name="targetStatus" value="SHORTLISTED" />
                          <button className="button button-secondary" type="submit">শর্টলিস্ট</button>
                        </form>
                      )}
                      <form action={reviewTuitionApplication}>
                        <input type="hidden" name="applicationId" value={app.id} />
                        <input type="hidden" name="targetStatus" value="SELECTED" />
                        <button className="button button-primary" type="submit">নির্বাচন করুন</button>
                      </form>
                      <form action={reviewTuitionApplication}>
                        <input type="hidden" name="applicationId" value={app.id} />
                        <input type="hidden" name="targetStatus" value="REJECTED" />
                        <button className="button button-secondary" type="submit">বাতিল</button>
                      </form>
                    </div>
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
