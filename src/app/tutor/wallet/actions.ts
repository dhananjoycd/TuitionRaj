"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { consumeScopedRateLimit } from "@/lib/rate-limit";
import { requireTutor } from "@/lib/require-tutor";
import { paymentSubmissionSchema } from "@/lib/wallet/schema";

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
    channel: formData.get("channel"),
    amountBdt: formData.get("amountBdt"),
    creditsRequested: formData.get("creditsRequested"),
    senderPhone: formData.get("senderPhone"),
    trxId: formData.get("trxId"),
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message;
    return { status: "error", message: firstIssue ?? "পেমেন্টের তথ্য সঠিকভাবে পূরণ করুন।" };
  }

  const prisma = getPrisma();
  try {
    await prisma.paymentSubmission.create({
      data: {
        tutorUserId: tutor.id,
        channel: parsed.data.channel,
        amountBdt: parsed.data.amountBdt,
        creditsRequested: parsed.data.creditsRequested,
        senderPhone: parsed.data.senderPhone,
        trxId: parsed.data.trxId,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return {
        status: "error",
        message: "এই পেমেন্ট মাধ্যম ও ট্রানজেকশন আইডি (TrxID) ইতিমধ্যে জমা হয়েছে।",
      };
    }
    return { status: "error", message: "পেমেন্ট তথ্য জমা করা যায়নি। আবার চেষ্টা করুন।" };
  }

  revalidatePath("/tutor/wallet");
  revalidatePath("/admin/payments");

  return {
    status: "success",
    message: "পেমেন্ট তথ্য জমা হয়েছে। অ্যাডমিন যাচাই করে ক্রেডিট যুক্ত করবেন।",
  };
}
