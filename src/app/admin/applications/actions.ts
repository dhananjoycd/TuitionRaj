"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPrisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/require-admin-permission";
import { reviewTuitionApplicationByAdmin } from "@/lib/wallet/applications";

export async function reviewTuitionApplication(formData: FormData) {
  const reviewer = await requireAdminPermission("APPLICATION_REVIEW");
  const applicationId = String(formData.get("applicationId") ?? "");
  const targetStatusRaw = String(formData.get("targetStatus") ?? "");
  const reviewNote = String(formData.get("reviewNote") ?? "").trim().slice(0, 400);

  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(applicationId)) {
    redirect("/admin/applications?feedback=invalid");
  }
  if (
    targetStatusRaw !== "UNDER_REVIEW" &&
    targetStatusRaw !== "SELECTED" &&
    targetStatusRaw !== "REJECTED"
  ) {
    redirect("/admin/applications?feedback=invalid");
  }

  const result = await reviewTuitionApplicationByAdmin({
    reviewerId: reviewer.id,
    applicationId,
    targetStatus: targetStatusRaw,
    reviewNote,
  });

  revalidatePath("/admin/applications");
  revalidatePath("/admin/requests");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/tutor/applications");
  revalidatePath("/tutor/wallet");
  revalidatePath("/opportunities");
  revalidatePath("/");

  if (!result.changed) {
    redirect(`/admin/applications?feedback=${result.code.toLowerCase()}`);
  }
  redirect(`/admin/applications?feedback=${result.status.toLowerCase()}`);
}

export async function unlockGuardianContactByAdmin(formData: FormData) {
  const reviewer = await requireAdminPermission("APPLICATION_REVIEW");
  const applicationId = String(formData.get("applicationId") ?? "");

  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(applicationId)) {
    redirect("/admin/applications?feedback=invalid");
  }

  const prisma = getPrisma();
  const updated = await prisma.$transaction(async (tx) => {
    const app = await tx.tuitionApplication.findUnique({
      where: { id: applicationId },
      select: { id: true, status: true, contactUnlockedAt: true },
    });
    if (!app) return false;
    if (app.status !== "APPLIED" && app.status !== "UNDER_REVIEW" && app.status !== "SHORTLISTED") {
      return false;
    }
    if (app.contactUnlockedAt) return false;

    const res = await tx.tuitionApplication.updateMany({
      where: { id: app.id, contactUnlockedAt: null },
      data: {
        contactUnlockedAt: new Date(),
        contactUnlockedById: reviewer.id,
        status: app.status === "APPLIED" ? "UNDER_REVIEW" : app.status,
      },
    });
    if (res.count === 1) {
      await tx.adminAuditLog.create({
        data: {
          actorId: reviewer.id,
          action: "UNLOCK_GUARDIAN_CONTACT",
          resourceType: "TUITION_APPLICATION",
          resourceId: app.id,
          details: "Explicit admin contact unlock for shortlisted/under-review demo coordination",
        },
      });
      return true;
    }
    return false;
  });

  revalidatePath("/admin/applications");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/tutor/applications");

  redirect(`/admin/applications?feedback=${updated ? "contact_unlocked" : "already_processed"}`);
}
