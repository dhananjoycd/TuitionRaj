"use server";

import { revalidatePath } from "next/cache";
import { ApplicationStatus, Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/require-admin-permission";
import { captureReservedCredits, releaseReservedCredits } from "@/lib/wallet/ledger";

const allowedAppTransitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
  APPLIED: ["SHORTLISTED", "SELECTED", "REJECTED"],
  UNDER_REVIEW: ["SHORTLISTED", "SELECTED", "REJECTED"],
  SHORTLISTED: ["SELECTED", "REJECTED"],
  SELECTED: [],
  REJECTED: [],
  WITHDRAWN: [],
  CANCELLED: [],
};

export async function reviewTuitionApplication(formData: FormData) {
  const reviewer = await requireAdminPermission("APPLICATION_REVIEW");
  const applicationId = String(formData.get("applicationId") ?? "");
  const targetStatusRaw = String(formData.get("targetStatus") ?? "");

  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(applicationId)) return;
  if (!Object.values(ApplicationStatus).includes(targetStatusRaw as ApplicationStatus)) return;
  const targetStatus = targetStatusRaw as ApplicationStatus;

  const prisma = getPrisma();

  await prisma.$transaction(
    async (tx) => {
      const app = await tx.tuitionApplication.findUnique({
        where: { id: applicationId },
        select: { id: true, tutorUserId: true, status: true, creditsReserved: true },
      });
      if (!app) return;

      const allowed = allowedAppTransitions[app.status];
      if (!allowed.includes(targetStatus)) return;

      const updated = await tx.tuitionApplication.updateMany({
        where: { id: app.id, status: app.status },
        data: { status: targetStatus },
      });
      if (updated.count !== 1) return;

      if (app.creditsReserved > 0) {
        if (targetStatus === "SELECTED") {
          await captureReservedCredits(tx, {
            userId: app.tutorUserId,
            credits: app.creditsReserved,
            idempotencyKey: `app-capture:${app.id}`,
            applicationId: app.id,
            actorId: reviewer.id,
          });
        } else if (targetStatus === "REJECTED") {
          await releaseReservedCredits(tx, {
            userId: app.tutorUserId,
            credits: app.creditsReserved,
            idempotencyKey: `app-release:${app.id}`,
            applicationId: app.id,
            reason: "আবেদন বাতিল হওয়ায় সংরক্ষিত ক্রেডিট ফেরত",
            actorId: reviewer.id,
          });
        }
      }

      await tx.adminAuditLog.create({
        data: {
          actorId: reviewer.id,
          action: `TUITION_APPLICATION_${targetStatus}`,
          resourceType: "TUITION_APPLICATION",
          resourceId: app.id,
        },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );

  revalidatePath("/admin/applications");
  revalidatePath("/tutor/applications");
  revalidatePath("/tutor/wallet");
}
