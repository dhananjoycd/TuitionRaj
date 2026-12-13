import "server-only";
import { PaymentSubmissionStatus, Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { creditWalletIdempotent } from "@/lib/wallet/ledger";
import { getCreditPackageById } from "@/lib/wallet/packages";

export async function createPaymentSubmissionServer(input: {
  tutorUserId: string;
  packageId: string;
  channel: "BKASH" | "NAGAD";
  senderPhone: string;
  trxId: string;
}): Promise<{ id: string; amountBdt: number; creditsRequested: number }> {
  const pkg = getCreditPackageById(input.packageId);
  if (!pkg) {
    throw new Error("INVALID_CREDIT_PACKAGE");
  }

  const normalizedTrxId = input.trxId.trim().replace(/\s+/g, "").toUpperCase();
  const prisma = getPrisma();

  const created = await prisma.paymentSubmission.create({
    data: {
      tutorUserId: input.tutorUserId,
      packageId: pkg.id,
      channel: input.channel,
      amountBdt: pkg.amountBdt,
      creditsRequested: pkg.credits,
      senderPhone: input.senderPhone,
      trxId: normalizedTrxId,
    },
    select: { id: true, amountBdt: true, creditsRequested: true },
  });

  return created;
}

export async function reportPaymentSubmissionIssue(input: {
  tutorUserId: string;
  submissionId: string;
  issueNote: string;
}): Promise<{ updated: boolean }> {
  const prisma = getPrisma();
  const result = await prisma.paymentSubmission.updateMany({
    where: {
      id: input.submissionId,
      tutorUserId: input.tutorUserId,
      status: { in: ["PENDING_REVIEW", "NEEDS_INFORMATION", "REJECTED"] },
    },
    data: {
      issueNote: input.issueNote.trim().slice(0, 300),
      issueReportedAt: new Date(),
    },
  });

  return { updated: result.count === 1 };
}

export type AdminReviewPaymentResult =
  | { changed: true; status: PaymentSubmissionStatus; creditsAdded: number }
  | {
      changed: false;
      code: "NOT_FOUND" | "ALREADY_PROCESSED" | "NOTE_REQUIRED" | "INVALID_ACTION";
    };

export async function reviewPaymentSubmissionByAdmin(input: {
  reviewerId: string;
  submissionId: string;
  actionType: "APPROVE" | "REJECT" | "NEEDS_INFORMATION";
  reviewNote?: string;
}): Promise<AdminReviewPaymentResult> {
  const note = input.reviewNote?.trim().slice(0, 300) ?? "";
  if ((input.actionType === "REJECT" || input.actionType === "NEEDS_INFORMATION") && !note) {
    return { changed: false, code: "NOTE_REQUIRED" };
  }

  const prisma = getPrisma();

  return prisma.$transaction(
    async (tx) => {
      const rows = await tx.$queryRaw<
        Array<{
          id: string;
          tutorUserId: string;
          packageId: string | null;
          amountBdt: number;
          creditsRequested: number;
          status: PaymentSubmissionStatus;
          channel: string;
          trxId: string;
        }>
      >`
        SELECT id, "tutorUserId", "packageId", "amountBdt", "creditsRequested", status, channel, "trxId"
        FROM "PaymentSubmission"
        WHERE id = ${input.submissionId}
        FOR UPDATE
      `;

      const submission = rows[0];
      if (!submission) {
        return { changed: false, code: "NOT_FOUND" };
      }
      if (submission.status !== "PENDING_REVIEW" && submission.status !== "NEEDS_INFORMATION") {
        return { changed: false, code: "ALREADY_PROCESSED" };
      }

      const targetStatus: PaymentSubmissionStatus =
        input.actionType === "APPROVE"
          ? "APPROVED"
          : input.actionType === "REJECT"
            ? "REJECTED"
            : "NEEDS_INFORMATION";

      // Server-side integrity check: if packageId is present, enforce server-side package credits.
      const pkg = submission.packageId ? getCreditPackageById(submission.packageId) : null;
      const creditsToCredit = pkg ? pkg.credits : submission.creditsRequested;

      const updated = await tx.paymentSubmission.updateMany({
        where: {
          id: submission.id,
          status: { in: ["PENDING_REVIEW", "NEEDS_INFORMATION"] },
        },
        data: {
          status: targetStatus,
          reviewNote: note || null,
          reviewedById: input.reviewerId,
          reviewedAt: new Date(),
        },
      });

      if (updated.count !== 1) {
        return { changed: false, code: "ALREADY_PROCESSED" };
      }

      if (targetStatus === "APPROVED") {
        await creditWalletIdempotent(tx, {
          userId: submission.tutorUserId,
          amount: creditsToCredit,
          idempotencyKey: `payment-topup:${submission.id}`,
          type: "TOP_UP",
          referenceType: "PAYMENT_SUBMISSION",
          referenceId: submission.id,
          reason: `${submission.channel} টপ-আপ অনুমোদন (${submission.trxId})`,
          actorId: input.reviewerId,
        });
      }

      await tx.adminAuditLog.create({
        data: {
          actorId: input.reviewerId,
          action: `PAYMENT_SUBMISSION_${targetStatus}`,
          resourceType: "PAYMENT_SUBMISSION",
          resourceId: submission.id,
          details: `${submission.channel} ${submission.trxId} (${creditsToCredit} credits)${note ? ` — ${note}` : ""}`,
        },
      });

      return {
        changed: true,
        status: targetStatus,
        creditsAdded: targetStatus === "APPROVED" ? creditsToCredit : 0,
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}
