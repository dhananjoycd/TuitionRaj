"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminPermission } from "@/lib/require-admin-permission";
import { reviewPaymentSubmissionByAdmin } from "@/lib/wallet/payments";

export async function reviewPaymentSubmission(formData: FormData) {
  const reviewer = await requireAdminPermission("FINANCE_REVIEW");
  const submissionId = String(formData.get("submissionId") ?? "");
  const actionType = String(formData.get("actionType") ?? "");
  const note = String(formData.get("reviewNote") ?? "").trim().slice(0, 300);

  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(submissionId)) {
    redirect("/admin/payments?feedback=invalid");
  }
  if (actionType !== "APPROVE" && actionType !== "REJECT" && actionType !== "NEEDS_INFORMATION") {
    redirect("/admin/payments?feedback=invalid");
  }

  const result = await reviewPaymentSubmissionByAdmin({
    reviewerId: reviewer.id,
    submissionId,
    actionType,
    reviewNote: note,
  });

  revalidatePath("/admin/payments");
  revalidatePath("/tutor/wallet");
  revalidatePath("/admin/audit-logs");

  if (!result.changed) {
    redirect(`/admin/payments?feedback=${result.code.toLowerCase()}`);
  }
  redirect(`/admin/payments?feedback=${result.status.toLowerCase()}`);
}
