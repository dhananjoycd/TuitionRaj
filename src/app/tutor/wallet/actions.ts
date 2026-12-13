"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { consumeScopedRateLimit } from "@/lib/rate-limit";
import { requireTutor } from "@/lib/require-tutor";
import { createPaymentSubmissionServer, reportPaymentSubmissionIssue } from "@/lib/wallet/payments";
import { paymentIssueReportSchema, paymentSubmissionSchema } from "@/lib/wallet/schema";

export type WalletActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function submitPaymentTopUp(
  _previous: WalletActionState,
  formData: FormData,
): Promise<WalletActionState> {
  const tutor = await requireTutor();

  const allowed = await consumeScopedRateLimit("tutor-payment-submit", tutor.id, 10, 60 * 60 * 1000);
  if (!allowed) {
    return { status: "error", message: "অনেকবার পেমেন্ট তথ্য জমা দেওয়া হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const parsed = paymentSubmissionSchema.safeParse({
    packageId: formData.get("packageId"),
    channel: formData.get("channel"),
    senderPhone: formData.get("senderPhone"),
    trxId: formData.get("trxId"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message;
    return { status: "error", message: firstIssue ?? "পেমেন্টের তথ্য সঠিকভাবে পূরণ করুন।" };
  }

  try {
    const created = await createPaymentSubmissionServer({
      tutorUserId: tutor.id,
      packageId: parsed.data.packageId,
      channel: parsed.data.channel,
      senderPhone: parsed.data.senderPhone,
      trxId: parsed.data.trxId,
    });

    revalidatePath("/tutor/wallet");
    revalidatePath("/admin/payments");

    return {
      status: "success",
      message: `${created.amountBdt} টাকার (${created.creditsRequested} ক্রেডিট) পেমেন্ট তথ্য জমা হয়েছে। অ্যাডমিন যাচাই করে ক্রেডিট যুক্ত করবেন।`,
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        status: "error",
        message: "এই পেমেন্ট মাধ্যম ও ট্রানজেকশন আইডি (TrxID) ইতিমধ্যে ব্যবহৃত হয়েছে।",
      };
    }
    return { status: "error", message: "পেমেন্ট তথ্য জমা করা যায়নি। আবার চেষ্টা করুন।" };
  }
}

export async function submitPaymentIssueReport(
  _previous: WalletActionState,
  formData: FormData,
): Promise<WalletActionState> {
  const tutor = await requireTutor();

  const allowed = await consumeScopedRateLimit("tutor-payment-issue", tutor.id, 10, 60 * 60 * 1000);
  if (!allowed) {
    return { status: "error", message: "অনেকবার সমস্যার রিপোর্ট পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const parsed = paymentIssueReportSchema.safeParse({
    submissionId: formData.get("submissionId"),
    issueNote: formData.get("issueNote"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "সমস্যার বিবরণ সঠিকভাবে লিখুন।",
    };
  }

  const result = await reportPaymentSubmissionIssue({
    tutorUserId: tutor.id,
    submissionId: parsed.data.submissionId,
    issueNote: parsed.data.issueNote,
  });

  if (!result.updated) {
    return {
      status: "error",
      message: "এই পেমেন্ট লেনদেনে সমস্যা রিপোর্ট করা যায়নি বা ইতিমধ্যে অনুমোদিত হয়েছে।",
    };
  }

  revalidatePath("/tutor/wallet");
  revalidatePath("/admin/payments");

  return {
    status: "success",
    message: "আপনার পেমেন্ট সংক্রান্ত সমস্যাটি অ্যাডমিনের কাছে পাঠানো হয়েছে।",
  };
}
