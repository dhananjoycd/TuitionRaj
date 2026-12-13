"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { requireTutor } from "@/lib/require-tutor";
import { applyToTuitionPost } from "@/lib/wallet/applications";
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

  try {
    const result = await applyToTuitionPost({
      tutorUserId: tutor.id,
      guardianRequestId: parsed.data.guardianRequestId,
      coverNote: parsed.data.coverNote,
    });

    revalidatePath(`/opportunities/${parsed.data.guardianRequestId}`);
    revalidatePath("/tutor/applications");
    revalidatePath("/tutor/wallet");
    revalidatePath("/admin/applications");

    return {
      status: "success",
      message:
        result.creditsReserved > 0
          ? `আপনার আবেদন গৃহীত হয়েছে — ${result.creditsReserved} ক্রেডিট সংরক্ষিত আছে।`
          : "আপনার আবেদন সফলভাবে জমা হয়েছে।",
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { status: "error", message: "আপনি ইতিমধ্যে এই টিউশনে আবেদন করেছেন।" };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      return { status: "error", message: "একসাথে একাধিক অনুরোধ আসায় আবেদন সম্পন্ন হয়নি। অনুগ্রহ করে আবার চেষ্টা করুন।" };
    }

    const code = error instanceof Error ? error.message : "";
    if (code === "TUTOR_NOT_VERIFIED") {
      return { status: "error", message: "আবেদন করার আগে আপনার টিউটর আইডি ভেরিফিকেশন অনুমোদন হতে হবে।" };
    }
    if (code === "TUITION_NOT_OPEN" || code === "TUITION_ALREADY_FILLED") {
      return { status: "error", message: "এই টিউশনটি আর আবেদনের জন্য খোলা নেই।" };
    }
    if (code === "ALREADY_APPLIED") {
      return { status: "error", message: "আপনি ইতিমধ্যে এই টিউশনে আবেদন করেছেন।" };
    }
    if (code === "INSUFFICIENT_CREDITS") {
      return {
        status: "error",
        message: "আপনার ওয়ালেটে পর্যাপ্ত ক্রেডিট নেই। অনুগ্রহ করে ক্রেডিট টপ-আপ করুন।",
      };
    }
    return { status: "error", message: "আবেদন সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।" };
  }
}
