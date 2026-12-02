"use server";

import { revalidatePath } from "next/cache";
import { getPrisma } from "@/lib/prisma";
import { consumeScopedRateLimit } from "@/lib/rate-limit";
import { requireTutor } from "@/lib/require-tutor";
import { savePrivateVerificationFile } from "@/lib/storage/private-storage";
import { tutorProfileUpdateSchema } from "@/lib/tutor/schema";

export type TutorActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function updateTutorProfile(
  _previous: TutorActionState,
  formData: FormData,
): Promise<TutorActionState> {
  const tutor = await requireTutor();

  const subjectsRaw = String(formData.get("preferredSubjectsText") ?? "");
  const preferredSubjects = subjectsRaw
    .split(/[\n,،]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const parsed = tutorProfileUpdateSchema.safeParse({
    fullName: formData.get("fullName"),
    institution: formData.get("institution"),
    department: formData.get("department"),
    academicYear: formData.get("academicYear"),
    bio: formData.get("bio"),
    preferredAreas: formData.getAll("preferredAreas"),
    preferredSubjects,
    preferredClasses: formData.getAll("preferredClasses"),
    portfolioEnabled: formData.get("portfolioEnabled") === "on",
  });

  if (!parsed.success) {
    return { status: "error", message: "তথ্যগুলো সঠিকভাবে যাচাই করে আবার চেষ্টা করুন।" };
  }

  const prisma = getPrisma();
  await prisma.tutorProfile.update({
    where: { userId: tutor.id },
    data: {
      fullName: parsed.data.fullName,
      institution: parsed.data.institution,
      department: parsed.data.department || null,
      academicYear: parsed.data.academicYear || null,
      bio: parsed.data.bio || null,
      preferredAreas: parsed.data.preferredAreas,
      preferredSubjects: parsed.data.preferredSubjects,
      preferredClasses: parsed.data.preferredClasses,
      portfolioEnabled: parsed.data.portfolioEnabled,
    },
  });

  revalidatePath("/tutor");
  revalidatePath("/tutor/profile");
  revalidatePath(`/tutors/${tutor.profile.username}`);

  return { status: "success", message: "আপনার টিউটর প্রোফাইল সংরক্ষিত হয়েছে।" };
}

const allowedDocTypes = new Set(["STUDENT_ID", "NID"]);

export async function submitTutorVerification(
  _previous: TutorActionState,
  formData: FormData,
): Promise<TutorActionState> {
  const tutor = await requireTutor();

  if (
    tutor.profile.verificationStatus !== "NOT_SUBMITTED" &&
    tutor.profile.verificationStatus !== "NEEDS_RESUBMISSION" &&
    tutor.profile.verificationStatus !== "REJECTED"
  ) {
    return {
      status: "error",
      message: "বর্তমান অবস্থায় নতুন ভেরিফিকেশন নথি জমা দেওয়া যাবে না।",
    };
  }

  const allowed = await consumeScopedRateLimit("tutor-verify", tutor.id, 5, 60 * 60 * 1000);
  if (!allowed) {
    return { status: "error", message: "অনেকবার আপলোডের চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const documentType = String(formData.get("documentType") ?? "");
  if (!allowedDocTypes.has(documentType)) {
    return { status: "error", message: "নথির ধরন নির্বাচন করুন।" };
  }

  const fileEntry = formData.get("documentFile");
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return { status: "error", message: "আইডি কার্ড বা নথির ছবি/পিডিএফ ফাইল নির্বাচন করুন।" };
  }

  let storedFile;
  try {
    storedFile = await savePrivateVerificationFile(fileEntry);
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "INVALID_FILE_SIZE") {
      return { status: "error", message: "ফাইলের আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।" };
    }
    return {
      status: "error",
      message: "শুধুমাত্র আসল JPG, PNG, WEBP ছবি অথবা PDF ফাইল আপলোড করা যাবে।",
    };
  }

  const prisma = getPrisma();
  await prisma.$transaction(async (transaction) => {
    await transaction.tutorVerificationDocument.create({
      data: {
        tutorProfileId: tutor.profile.id,
        documentType,
        storageKey: storedFile.storageKey,
        mimeType: storedFile.mimeType,
        sizeBytes: storedFile.sizeBytes,
        originalFilename: storedFile.originalFilename,
      },
    });

    await transaction.tutorProfile.update({
      where: { id: tutor.profile.id },
      data: {
        verificationStatus: "PENDING",
        verificationNote: null,
      },
    });
  });

  revalidatePath("/tutor");
  revalidatePath("/tutor/verification");
  revalidatePath("/admin/verifications");

  return {
    status: "success",
    message: "আপনার ভেরিফিকেশন নথি নিরাপদে জমা হয়েছে। অ্যাডমিন যাচাই করে ফলাফল জানাবেন।",
  };
}
