import "server-only";
import { ApplicationStatus, Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import {
  captureReservedCredits,
  getApplicationCreditCost,
  getMaxSelectedTutorsPerTuition,
  releaseReservedCredits,
  reserveCreditsForApplication,
} from "@/lib/wallet/ledger";

interface LockedTuitionRow {
  id: string;
  status: string;
  creditCost: number | null;
  maxSelectedTutors: number;
}

interface LockedApplicationRow {
  id: string;
  guardianRequestId: string;
  tutorUserId: string;
  status: ApplicationStatus;
  creditsReserved: number;
}

export async function applyToTuitionPost(input: {
  tutorUserId: string;
  guardianRequestId: string;
  coverNote?: string;
}): Promise<{ applicationId: string; creditsReserved: number }> {
  const prisma = getPrisma();

  return prisma.$transaction(
    async (tx) => {
      const profile = await tx.tutorProfile.findUnique({
        where: { userId: input.tutorUserId },
        select: { verificationStatus: true },
      });
      if (!profile || profile.verificationStatus !== "APPROVED") {
        throw new Error("TUTOR_NOT_VERIFIED");
      }

      const tuitionRows = await tx.$queryRaw<LockedTuitionRow[]>`
        SELECT id, status, "creditCost", "maxSelectedTutors"
        FROM "GuardianRequest"
        WHERE id = ${input.guardianRequestId}
        FOR UPDATE
      `;
      const tuition = tuitionRows[0];
      if (!tuition || tuition.status !== "PUBLISHED") {
        throw new Error("TUITION_NOT_OPEN");
      }

      const maxSelected = Math.max(1, tuition.maxSelectedTutors || getMaxSelectedTutorsPerTuition());
      const selectedCount = await tx.tuitionApplication.count({
        where: { guardianRequestId: tuition.id, status: "SELECTED" },
      });
      if (selectedCount >= maxSelected) {
        throw new Error("TUITION_ALREADY_FILLED");
      }

      const existing = await tx.tuitionApplication.findUnique({
        where: {
          guardianRequestId_tutorUserId: {
            guardianRequestId: tuition.id,
            tutorUserId: input.tutorUserId,
          },
        },
        select: { id: true },
      });
      if (existing) {
        throw new Error("ALREADY_APPLIED");
      }

      const creditCost =
        tuition.creditCost !== null && Number.isSafeInteger(tuition.creditCost) && tuition.creditCost >= 0
          ? tuition.creditCost
          : getApplicationCreditCost();

      const application = await tx.tuitionApplication.create({
        data: {
          guardianRequestId: tuition.id,
          tutorUserId: input.tutorUserId,
          coverNote: input.coverNote?.trim() || null,
          creditsReserved: creditCost,
          status: "APPLIED",
        },
        select: { id: true },
      });

      await reserveCreditsForApplication(tx, {
        userId: input.tutorUserId,
        credits: creditCost,
        idempotencyKey: `app-reserve:${tuition.id}:${input.tutorUserId}`,
        applicationId: application.id,
      });

      return { applicationId: application.id, creditsReserved: creditCost };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

export async function withdrawTutorApplicationTx(input: {
  tutorUserId: string;
  applicationId: string;
}): Promise<{ releasedCredits: number }> {
  const prisma = getPrisma();

  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw<LockedApplicationRow[]>`
        SELECT id, "guardianRequestId", "tutorUserId", status, "creditsReserved"
        FROM "TuitionApplication"
        WHERE id = ${input.applicationId} AND "tutorUserId" = ${input.tutorUserId}
        FOR UPDATE
      `;
      const app = rows[0];
      if (!app) {
        throw new Error("APPLICATION_NOT_FOUND");
      }

      if (app.status === "UNDER_REVIEW" || app.status === "SHORTLISTED" || app.status === "SELECTED") {
        throw new Error("WITHDRAWAL_LOCKED");
      }
      if (app.status !== "APPLIED") {
        throw new Error("INVALID_TRANSITION");
      }

      const updated = await tx.tuitionApplication.updateMany({
        where: { id: app.id, tutorUserId: input.tutorUserId, status: "APPLIED" },
        data: { status: "TUTOR_WITHDRAWN" },
      });
      if (updated.count !== 1) {
        throw new Error("CONCURRENT_MODIFICATION");
      }

      if (app.creditsReserved > 0) {
        await releaseReservedCredits(tx, {
          userId: input.tutorUserId,
          credits: app.creditsReserved,
          idempotencyKey: `app-release:${app.id}`,
          applicationId: app.id,
          reason: "টিউটর আবেদন প্রত্যাহার করেছেন",
          actorId: input.tutorUserId,
        });
      }

      return { releasedCredits: app.creditsReserved };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

const allowedAdminAppTransitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {
  APPLIED: ["UNDER_REVIEW", "SELECTED", "REJECTED"],
  UNDER_REVIEW: ["SELECTED", "REJECTED"],
  SHORTLISTED: ["SELECTED", "REJECTED"],
  SELECTED: [],
  REJECTED: [],
  WITHDRAWN: [],
  CANCELLED: [],
  TUTOR_WITHDRAWN: [],
  TUITION_CANCELLED: [],
};

export type AdminReviewApplicationResult =
  | { changed: true; status: ApplicationStatus; autoReleasedCount: number }
  | {
      changed: false;
      code:
        | "NOT_FOUND"
        | "ALREADY_PROCESSED"
        | "INVALID_TRANSITION"
        | "NOTE_REQUIRED"
        | "MAX_SELECTED_REACHED";
    };

export async function reviewTuitionApplicationByAdmin(input: {
  reviewerId: string;
  applicationId: string;
  targetStatus: "UNDER_REVIEW" | "SELECTED" | "REJECTED";
  reviewNote?: string;
}): Promise<AdminReviewApplicationResult> {
  const note = input.reviewNote?.trim().slice(0, 400) ?? "";
  if (input.targetStatus === "REJECTED" && !note) {
    return { changed: false, code: "NOTE_REQUIRED" };
  }

  const prisma = getPrisma();

  return prisma.$transaction(
    async (tx) => {
      const targetMeta = await tx.tuitionApplication.findUnique({
        where: { id: input.applicationId },
        select: { guardianRequestId: true },
      });
      if (!targetMeta) {
        return { changed: false, code: "NOT_FOUND" };
      }

      // Enforce global lock hierarchy: GuardianRequest -> TuitionApplication -> WalletAccount
      const tuitionRows = await tx.$queryRaw<LockedTuitionRow[]>`
        SELECT id, status, "creditCost", "maxSelectedTutors"
        FROM "GuardianRequest"
        WHERE id = ${targetMeta.guardianRequestId}
        FOR UPDATE
      `;
      const tuition = tuitionRows[0];
      if (!tuition) {
        return { changed: false, code: "NOT_FOUND" };
      }

      const appRows = await tx.$queryRaw<LockedApplicationRow[]>`
        SELECT id, "guardianRequestId", "tutorUserId", status, "creditsReserved"
        FROM "TuitionApplication"
        WHERE id = ${input.applicationId}
        FOR UPDATE
      `;
      const app = appRows[0];
      if (!app) {
        return { changed: false, code: "NOT_FOUND" };
      }

      if (app.status === input.targetStatus) {
        return { changed: false, code: "ALREADY_PROCESSED" };
      }

      const allowed = allowedAdminAppTransitions[app.status];
      if (!allowed.includes(input.targetStatus)) {
        return { changed: false, code: "INVALID_TRANSITION" };
      }

      let autoReleasedCount = 0;

      if (input.targetStatus === "SELECTED") {
        const maxSelected = Math.max(1, tuition.maxSelectedTutors || getMaxSelectedTutorsPerTuition());
        const currentSelectedCount = await tx.tuitionApplication.count({
          where: { guardianRequestId: app.guardianRequestId, status: "SELECTED" },
        });
        if (currentSelectedCount >= maxSelected) {
          return { changed: false, code: "MAX_SELECTED_REACHED" };
        }

        const updated = await tx.tuitionApplication.updateMany({
          where: { id: app.id, status: app.status },
          data: {
            status: "SELECTED",
            reviewNote: note || null,
            contactUnlockedAt: new Date(),
            contactUnlockedById: input.reviewerId,
          },
        });
        if (updated.count !== 1) {
          return { changed: false, code: "ALREADY_PROCESSED" };
        }

        if (app.creditsReserved > 0) {
          await captureReservedCredits(tx, {
            userId: app.tutorUserId,
            credits: app.creditsReserved,
            idempotencyKey: `app-capture:${app.id}`,
            applicationId: app.id,
            actorId: input.reviewerId,
          });
        }

        const reachedCap = currentSelectedCount + 1 >= maxSelected;
        if (reachedCap) {
          const otherHeldApps = await tx.tuitionApplication.findMany({
            where: {
              guardianRequestId: app.guardianRequestId,
              id: { not: app.id },
              status: { in: ["APPLIED", "UNDER_REVIEW", "SHORTLISTED"] },
            },
            orderBy: { id: "asc" },
            select: { id: true, tutorUserId: true, status: true, creditsReserved: true },
          });

          for (const other of otherHeldApps) {
            const released = await tx.tuitionApplication.updateMany({
              where: { id: other.id, status: other.status },
              data: {
                status: "TUITION_CANCELLED",
                reviewNote: "অন্য টিউটর নির্বাচিত হওয়ায় আবেদনটি স্বয়ংক্রিয়ভাবে সম্পন্ন হয়েছে।",
              },
            });
            if (released.count === 1) {
              autoReleasedCount += 1;
              if (other.creditsReserved > 0) {
                await releaseReservedCredits(tx, {
                  userId: other.tutorUserId,
                  credits: other.creditsReserved,
                  idempotencyKey: `app-release:${other.id}`,
                  applicationId: other.id,
                  reason: "অন্য টিউটর নির্বাচিত হওয়ায় সংরক্ষিত ক্রেডিট ফেরত",
                  actorId: input.reviewerId,
                });
              }
            }
          }

          if (tuition.status === "PUBLISHED") {
            await tx.guardianRequest.update({
              where: { id: tuition.id },
              data: { status: "CLOSED" },
            });
            await tx.adminAuditLog.create({
              data: {
                actorId: input.reviewerId,
                action: "AUTO_CLOSE_GUARDIAN_REQUEST_ON_SELECTION",
                resourceType: "GUARDIAN_REQUEST",
                resourceId: tuition.id,
                details: `Selected application ${app.id}; auto-released ${autoReleasedCount} held applications`,
              },
            });
          }
        }
      } else {
        const updated = await tx.tuitionApplication.updateMany({
          where: { id: app.id, status: app.status },
          data: {
            status: input.targetStatus,
            reviewNote: note || null,
          },
        });
        if (updated.count !== 1) {
          return { changed: false, code: "ALREADY_PROCESSED" };
        }

        if (input.targetStatus === "REJECTED" && app.creditsReserved > 0) {
          await releaseReservedCredits(tx, {
            userId: app.tutorUserId,
            credits: app.creditsReserved,
            idempotencyKey: `app-release:${app.id}`,
            applicationId: app.id,
            reason: `আবেদন বাতিল: ${note}`,
            actorId: input.reviewerId,
          });
        }
      }

      await tx.adminAuditLog.create({
        data: {
          actorId: input.reviewerId,
          action: `TUITION_APPLICATION_${input.targetStatus}`,
          resourceType: "TUITION_APPLICATION",
          resourceId: app.id,
          details: note || null,
        },
      });

      return { changed: true, status: input.targetStatus, autoReleasedCount };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

export async function releaseHeldApplicationsForTuitionTx(
  tx: Prisma.TransactionClient,
  input: {
    guardianRequestId: string;
    actorId: string | null;
    reason: string;
  },
): Promise<number> {
  const heldApps = await tx.tuitionApplication.findMany({
    where: {
      guardianRequestId: input.guardianRequestId,
      status: { in: ["APPLIED", "UNDER_REVIEW", "SHORTLISTED"] },
    },
    orderBy: { id: "asc" },
    select: { id: true, tutorUserId: true, status: true, creditsReserved: true },
  });

  let releasedCount = 0;
  for (const app of heldApps) {
    const updated = await tx.tuitionApplication.updateMany({
      where: { id: app.id, status: app.status },
      data: {
        status: "TUITION_CANCELLED",
        reviewNote: input.reason,
      },
    });
    if (updated.count === 1) {
      releasedCount += 1;
      if (app.creditsReserved > 0) {
        await releaseReservedCredits(tx, {
          userId: app.tutorUserId,
          credits: app.creditsReserved,
          idempotencyKey: `app-release:${app.id}`,
          applicationId: app.id,
          reason: input.reason,
          actorId: input.actorId ?? app.tutorUserId,
        });
      }
    }
  }

  return releasedCount;
}
