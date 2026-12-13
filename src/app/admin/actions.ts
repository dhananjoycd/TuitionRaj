"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  GuardianRequestStatus,
  Prisma,
  TutorVerificationStatus,
  UserRole,
} from "@/generated/prisma/client";
import { auth } from "@/auth";
import { broadcastPublishedTuitionToTelegram } from "@/lib/notifications/telegram";
import { getPrisma } from "@/lib/prisma";
import { requireRequestReviewer } from "@/lib/require-request-reviewer";
import { requireVerificationReviewer } from "@/lib/require-verification-reviewer";
import { releaseHeldApplicationsForTuitionTx } from "@/lib/wallet/applications";

const allowedRequestTransitions: Record<GuardianRequestStatus, readonly GuardianRequestStatus[]> = {
  PENDING_REVIEW: ["PUBLISHED", "CLARIFICATION_REQUESTED", "REJECTED"],
  CLARIFICATION_REQUESTED: ["PUBLISHED", "REJECTED", "PENDING_REVIEW"],
  PUBLISHED: ["CLOSED", "PENDING_REVIEW"],
  REJECTED: ["PENDING_REVIEW"],
  CLOSED: ["PUBLISHED"],
};

const moderationAuditAction: Record<GuardianRequestStatus, string> = {
  PENDING_REVIEW: "REOPEN_GUARDIAN_REQUEST",
  CLARIFICATION_REQUESTED: "REQUEST_GUARDIAN_CLARIFICATION",
  PUBLISHED: "PUBLISH_GUARDIAN_REQUEST",
  REJECTED: "REJECT_GUARDIAN_REQUEST",
  CLOSED: "CLOSE_GUARDIAN_REQUEST",
};

export async function markGuardianContacted(formData: FormData) {
  const reviewer = await requireRequestReviewer();
  const prisma = getPrisma();
  const requestId = String(formData.get("requestId") ?? "");
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(requestId)) {
    redirect("/admin/requests?feedback=invalid");
  }

  let changed = false;
  await prisma.$transaction(async (transaction) => {
    const update = await transaction.guardianRequest.updateMany({
      where: {
        id: requestId,
        status: { in: ["PENDING_REVIEW", "CLARIFICATION_REQUESTED"] },
        adminContactedAt: null,
      },
      data: { adminContactedAt: new Date(), adminContactedById: reviewer.id },
    });

    if (update.count === 1) {
      changed = true;
      await transaction.adminAuditLog.create({
        data: {
          actorId: reviewer.id,
          action: "GUARDIAN_CONTACTED_BY_PHONE",
          resourceType: "GUARDIAN_REQUEST",
          resourceId: requestId,
        },
      });
    }
  });

  revalidatePath("/admin/requests");
  revalidatePath("/admin/audit-logs");
  redirect(`/admin/requests?feedback=${changed ? "contacted" : "already_processed"}`);
}

export async function moderateGuardianRequest(formData: FormData) {
  const reviewer = await requireRequestReviewer();
  const prisma = getPrisma();
  const requestId = String(formData.get("requestId") ?? "");
  const targetStatusRaw = String(formData.get("targetStatus") ?? "");
  const moderationNote = String(formData.get("moderationNote") ?? "").trim().slice(0, 400);
  const creditCostRaw = String(formData.get("creditCost") ?? "").trim();

  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(requestId)) {
    redirect("/admin/requests?feedback=invalid");
  }
  if (!Object.values(GuardianRequestStatus).includes(targetStatusRaw as GuardianRequestStatus)) {
    redirect("/admin/requests?feedback=invalid");
  }
  const targetStatus = targetStatusRaw as GuardianRequestStatus;

  if (
    (targetStatus === "REJECTED" || targetStatus === "CLARIFICATION_REQUESTED") &&
    !moderationNote
  ) {
    redirect("/admin/requests?feedback=note_required");
  }

  let parsedCreditCost: number | undefined;
  if (creditCostRaw !== "") {
    const num = Number.parseInt(creditCostRaw, 10);
    if (!Number.isSafeInteger(num) || num < 0 || num > 1000) {
      redirect("/admin/requests?feedback=invalid");
    }
    parsedCreditCost = num;
  }

  let publishedPayload: {
    id: string;
    referenceCode: string;
    area: string;
    classLevel: string;
    curriculum: string | null;
    subjects: string[];
    scheduleDays: string[];
    budgetRange: string | null;
  } | null = null;

  let outcome: "updated" | "already_processed" | "invalid" = "already_processed";

  await prisma.$transaction(
    async (transaction) => {
      const existing = await transaction.guardianRequest.findUnique({
        where: { id: requestId },
        select: {
          id: true,
          status: true,
          referenceCode: true,
          area: true,
          classLevel: true,
          curriculum: true,
          subjects: true,
          scheduleDays: true,
          budgetRange: true,
        },
      });
      if (!existing) {
        outcome = "invalid";
        return;
      }

      if (existing.status === targetStatus) {
        outcome = "already_processed";
        return;
      }

      const allowed = allowedRequestTransitions[existing.status];
      if (!allowed.includes(targetStatus)) {
        outcome = "already_processed";
        return;
      }

      const updated = await transaction.guardianRequest.updateMany({
        where: { id: existing.id, status: existing.status },
        data: {
          status: targetStatus,
          ...(moderationNote ? { moderationNote } : {}),
          ...(parsedCreditCost !== undefined ? { creditCost: parsedCreditCost } : {}),
          ...(targetStatus === "PUBLISHED" ? { telegramDeliveryStatus: "PENDING", telegramLastError: null } : {}),
        },
      });

      if (updated.count === 1) {
        outcome = "updated";
        let releasedCount = 0;

        if (targetStatus === "CLOSED" || targetStatus === "REJECTED") {
          releasedCount = await releaseHeldApplicationsForTuitionTx(transaction, {
            guardianRequestId: existing.id,
            actorId: reviewer.id,
            reason:
              targetStatus === "REJECTED"
                ? "টিউশন অনুরোধ বাতিল হওয়ায় সংরক্ষিত ক্রেডিট ফেরত"
                : "টিউশন বন্ধ হওয়ায় সংরক্ষিত ক্রেডিট ফেরত",
          });
        }

        await transaction.adminAuditLog.create({
          data: {
            actorId: reviewer.id,
            action: moderationAuditAction[targetStatus],
            resourceType: "GUARDIAN_REQUEST",
            resourceId: existing.id,
            details: [
              moderationNote || null,
              releasedCount > 0 ? `Auto-released ${releasedCount} held applications` : null,
            ]
              .filter(Boolean)
              .join(" · ") || null,
          },
        });

        if (targetStatus === "PUBLISHED") {
          publishedPayload = {
            id: existing.id,
            referenceCode: existing.referenceCode,
            area: existing.area,
            classLevel: existing.classLevel,
            curriculum: existing.curriculum,
            subjects: existing.subjects,
            scheduleDays: existing.scheduleDays,
            budgetRange: existing.budgetRange,
          };
        }
      }
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );

  if (publishedPayload) {
    await broadcastPublishedTuitionToTelegram(publishedPayload);
  }

  revalidatePath("/admin/requests");
  revalidatePath("/admin/applications");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/tutor/applications");
  revalidatePath("/tutor/wallet");
  revalidatePath("/opportunities");
  revalidatePath("/");

  redirect(`/admin/requests?status=${targetStatus}&feedback=${outcome}`);
}

export async function retryTelegramBroadcast(formData: FormData) {
  const reviewer = await requireRequestReviewer();
  const requestId = String(formData.get("requestId") ?? "");
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(requestId)) {
    redirect("/admin/requests?feedback=invalid");
  }

  const prisma = getPrisma();
  const tuition = await prisma.guardianRequest.findFirst({
    where: { id: requestId, status: "PUBLISHED" },
    select: {
      id: true,
      referenceCode: true,
      area: true,
      classLevel: true,
      curriculum: true,
      subjects: true,
      scheduleDays: true,
      budgetRange: true,
    },
  });

  if (!tuition) {
    redirect("/admin/requests?status=PUBLISHED&feedback=invalid");
  }

  const result = await broadcastPublishedTuitionToTelegram(tuition);
  await prisma.adminAuditLog.create({
    data: {
      actorId: reviewer.id,
      action: result.sent ? "RETRY_TELEGRAM_BROADCAST_SENT" : "RETRY_TELEGRAM_BROADCAST_FAILED",
      resourceType: "GUARDIAN_REQUEST",
      resourceId: tuition.id,
      details: result.error ?? "Broadcast delivered",
    },
  });

  revalidatePath("/admin/requests");
  revalidatePath("/admin/audit-logs");

  redirect(`/admin/requests?status=PUBLISHED&feedback=${result.sent ? "telegram_sent" : "telegram_failed"}`);
}

const allowedVerificationTransitions: Record<TutorVerificationStatus, readonly TutorVerificationStatus[]> = {
  NOT_SUBMITTED: [],
  PENDING: ["APPROVED", "NEEDS_RESUBMISSION", "REJECTED"],
  NEEDS_RESUBMISSION: ["APPROVED", "REJECTED"],
  APPROVED: ["SUSPENDED"],
  REJECTED: ["PENDING"],
  SUSPENDED: ["APPROVED"],
};

export async function reviewTutorVerification(formData: FormData) {
  const reviewer = await requireVerificationReviewer();
  const prisma = getPrisma();
  const profileId = String(formData.get("profileId") ?? "");
  const targetStatusRaw = String(formData.get("targetStatus") ?? "");
  const note = String(formData.get("verificationNote") ?? "").trim().slice(0, 400);

  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(profileId)) {
    redirect("/admin/verifications?feedback=invalid");
  }
  if (!Object.values(TutorVerificationStatus).includes(targetStatusRaw as TutorVerificationStatus)) {
    redirect("/admin/verifications?feedback=invalid");
  }
  const targetStatus = targetStatusRaw as TutorVerificationStatus;

  if ((targetStatus === "REJECTED" || targetStatus === "NEEDS_RESUBMISSION" || targetStatus === "SUSPENDED") && !note) {
    redirect("/admin/verifications?feedback=note_required");
  }

  let changed = false;
  await prisma.$transaction(async (transaction) => {
    const existing = await transaction.tutorProfile.findUnique({
      where: { id: profileId },
      select: { id: true, verificationStatus: true },
    });
    if (!existing) return;

    const allowed = allowedVerificationTransitions[existing.verificationStatus];
    if (!allowed.includes(targetStatus)) return;

    const updated = await transaction.tutorProfile.updateMany({
      where: { id: existing.id, verificationStatus: existing.verificationStatus },
      data: {
        verificationStatus: targetStatus,
        verificationNote: note || null,
        verifiedAt: targetStatus === "APPROVED" ? new Date() : null,
        verifiedById: targetStatus === "APPROVED" ? reviewer.id : null,
      },
    });

    if (updated.count === 1) {
      changed = true;
      await transaction.adminAuditLog.create({
        data: {
          actorId: reviewer.id,
          action: `TUTOR_VERIFICATION_${targetStatus}`,
          resourceType: "TUTOR_PROFILE",
          resourceId: existing.id,
          details: note || null,
        },
      });
    }
  });

  revalidatePath("/admin/verifications");
  revalidatePath("/admin/audit-logs");
  revalidatePath("/tutor");
  revalidatePath("/tutor/verification");
  revalidatePath("/tutors");

  redirect(`/admin/verifications?feedback=${changed ? targetStatus.toLowerCase() : "already_processed"}`);
}

export async function adminSignOut() {
  const session = await auth();
  if (session?.user?.id) {
    const prisma = getPrisma();
    const adminUser = await prisma.user.findFirst({
      where: { id: session.user.id, role: UserRole.ADMIN, mfaEnabled: true },
      select: { id: true },
    });
    if (adminUser) {
      await prisma.adminAuditLog.create({
        data: {
          actorId: adminUser.id,
          action: "ADMIN_SIGN_OUT",
          resourceType: "USER",
          resourceId: adminUser.id,
        },
      });
    }
  }

  const { signOut } = await import("@/auth");
  await signOut({ redirectTo: "/admin/sign-in" });
}
