"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { requireTutor } from "@/lib/require-tutor";
import { getApplicationCreditCost, reserveCreditsForApplication } from "@/lib/wallet/ledger";
import { tuitionApplicationSchema } from "@/lib/wallet/schema";

export type ApplyActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function applyToPublishedTuition(
  _previous: ApplyActionState,
  formData: FormData,
): Promise<ApplyActionState> {
  const tutor = await requireTutor();

  if (tutor.profile.verificationStatus !== "APPROVED") {
    return {
      status: "error",
      message: "আবেদন করার আগে আপনার টিউটর আইডি ভেরিফিকেশন অনুমোদন হতে হবে।",
    };
  }

  const parsed = tuitionApplicationSchema.safeParse({
    guardianRequestId: formData.get("guardianRequestId"),
    coverNote: formData.get("coverNote"),
  });

  if (!parsed.success) {
    return { status: "error", message: "আবেদনের তথ্য সঠিকভাবে দিন।" };
  }

  const prisma = getPrisma();
  const creditCost = getApplicationCreditCost();

  try {
    await prisma.$transaction(
      async (tx) => {
        const tuition = await tx.guardianRequest.findFirst({
          where: { id: parsed.data.guardianRequestId, status: "PUBLISHED" },
          select: { id: true },
        });
        if (!tuition) {
          throw new Error("TUITION_NOT_OPEN");
        }

        const existing = await tx.tuitionApplication.findUnique({
          where: {
            guardianRequestId_tutorUserId: {
              guardianRequestId: tuition.id,
              tutorUserId: tutor.id,
            },
          },
          select: { id: true },
        });
        if (existing) {
          throw new Error("ALREADY_APPLIED");
        }

        const application = await tx.tuitionApplication.create({
          data: {
            guardianRequestId: tuition.id,
            tutorUserId: tutor.id,
            coverNote: parsed.data.coverNote || null,
            creditsReserved: creditCost,
          },
          select: { id: true },
        });

        await reserveCreditsForApplication(tx, {
          userId: tutor.id,
          credits: creditCost,
          idempotencyKey: `app-reserve:${tuition.id}:${tutor.id}`,
          applicationId: application.id,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "TUITION_NOT_OPEN") {
      return { status: "error", message: "এই টিউশনটি আর আবেদনের জন্য খোলা নেই।" };
    }
    if (code === "ALREADY_APPLIED") {
      return { status: "error", message: "আপনি ইতিমধ্যে এই টিউশনে আবেদন করেছেন।" };
    }
    if (code === "INSUFFICIENT_CREDITS") {
      return {
        status: "error",
        message: "আপনার ওয়ালেটে পর্যাপ্ত ক্রেডিট নেই। অনুগ্রহ করে ক্রেডিট টপ-আপ করুন।",
      };
    }
    return { status: "error", message: "আবেদন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।" };
  }

  revalidatePath(`/opportunities/${parsed.data.guardianRequestId}`);
  revalidatePath("/tutor/applications");
  revalidatePath("/tutor/wallet");
  revalidatePath("/admin/applications");

  return {
    status: "success",
    message: "আপনার আবেদন সফলভাবে জমা হয়েছে।",
  };
}
