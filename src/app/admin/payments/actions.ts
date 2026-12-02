"use server";

import { revalidatePath } from "next/cache";
import { PaymentSubmissionStatus, Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { requireAdminPermission } from "@/lib/require-admin-permission";
import { creditWalletIdempotent } from "@/lib/wallet/ledger";

export async function reviewPaymentSubmission(formData: FormData) {
  const reviewer = await requireAdminPermission("FINANCE_REVIEW");
  const submissionId = String(formData.get("submissionId") ?? "");
  const actionType = String(formData.get("actionType") ?? "");
  const note = String(formData.get("reviewNote") ?? "").trim().slice(0, 300);

  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(submissionId)) return;
  if (actionType !== "APPROVE" && actionType !== "REJECT" && actionType !== "NEEDS_INFORMATION") return;
  if ((actionType === "REJECT" || actionType === "NEEDS_INFORMATION") && !note) return;

  const prisma = getPrisma();

  await prisma.$transaction(
    async (tx) => {
      const submission = await tx.paymentSubmission.findUnique({
        where: { id: submissionId },
        select: {
          id: true,
          tutorUserId: true,
          creditsRequested: true,
          status: true,
          channel: true,
          trxId: true,
        },
      });
      if (!submission) return;
      if (submission.status !== "PENDING_REVIEW" && submission.status !== "NEEDS_INFORMATION") return;

      const targetStatus: PaymentSubmissionStatus =
        actionType === "APPROVE"
          ? "APPROVED"
          : actionType === "REJECT"
            ? "REJECTED"
            : "NEEDS_INFORMATION";

      const updated = await tx.paymentSubmission.updateMany({
        where: {
          id: submission.id,
          status: { in: ["PENDING_REVIEW", "NEEDS_INFORMATION"] },
        },
        data: {
          status: targetStatus,
          reviewNote: note || null,
          reviewedById: reviewer.id,
          reviewedAt: new Date(),
        },
      });

      if (updated.count !== 1) return;

      if (targetStatus === "APPROVED") {
        await creditWalletIdempotent(tx, {
          userId: submission.tutorUserId,
          amount: submission.creditsRequested,
          idempotencyKey: `payment-topup:${submission.id}`,
          type: "TOP_UP",
          referenceType: "PAYMENT_SUBMISSION",
          referenceId: submission.id,
          reason: `${submission.channel} টপ-আপ অনুমোদন (${submission.trxId})`,
          actorId: reviewer.id,
        });
      }

      await tx.adminAuditLog.create({
        data: {
          actorId: reviewer.id,
          action: `PAYMENT_SUBMISSION_${targetStatus}`,
          resourceType: "PAYMENT_SUBMISSION",
          resourceId: submission.id,
        },
      });
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );

  revalidatePath("/admin/payments");
  revalidatePath("/tutor/wallet");
}
