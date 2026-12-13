"use server";

import { revalidatePath } from "next/cache";
import { getPrisma } from "@/lib/prisma";
import { consumeScopedRateLimit } from "@/lib/rate-limit";
import { requireTutor } from "@/lib/require-tutor";
import { deletePrivateVerificationFile, savePrivateVerificationFile } from "@/lib/storage/private-storage";
import { deletePublicProfilePhoto, savePublicProfilePhoto } from "@/lib/storage/public-profile-storage";
import { tutorProfileUpdateSchema } from "@/lib/tutor/schema";

export type TutorActionState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function uploadTutorProfilePhoto(
  _previous: TutorActionState,
  formData: FormData,
): Promise<TutorActionState> {
  const tutor = await requireTutor();

  const allowed = await consumeScopedRateLimit("tutor-photo", tutor.id, 10, 60 * 60 * 1000);
  if (!allowed) {
    return { status: "error", message: "অনেকবার ছবি আপলোডের চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const fileEntry = formData.get("profilePhoto");
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return { status: "error", message: "প্রোফাইলের জন্য একটি JPG, PNG বা WEBP ছবি নির্বাচন করুন।" };
  }

  let stored;
  try {
    stored = await savePublicProfilePhoto(fileEntry);
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    if (code === "INVALID_FILE_SIZE") {
      return { status: "error", message: "ছবির আকার সর্বোচ্চ ৫ মেগাবাইটের মধ্যে হতে হবে।" };
    }
    return { status: "error", message: "সঠিক JPG, PNG বা WEBP ছবি আপলোড করুন।" };
  }

  const prisma = getPrisma();
  const previousKey = tutor.profile.profilePhotoKey;

  await prisma.tutorProfile.update({
    where: { userId: tutor.id },
    data: { profilePhotoKey: stored.storageKey },
  });

  if (previousKey && previousKey !== stored.storageKey) {
    await deletePublicProfilePhoto(previousKey);
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/profile");
  revalidatePath("/tutors");
  revalidatePath(`/tutors/${tutor.profile.username}`);

  return {
    status: "success",
    message: "প্রোফাইল ছবি EXIF মেটাডাটা অপসারণ ও অপ্টিমাইজ করে সংরক্ষণ করা হয়েছে।",
  };
}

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

  const achievementsRaw = String(formData.get("achievementsText") ?? "");
  const achievements = achievementsRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const parsed = tutorProfileUpdateSchema.safeParse({
    fullName: formData.get("fullName"),
    institution: formData.get("institution"),
    department: formData.get("department"),
    academicYear: formData.get("academicYear"),
    headline: formData.get("headline"),
    experienceYears: formData.get("experienceYears"),
    expectedSalaryMin: formData.get("expectedSalaryMin"),
    teachingMode: formData.get("teachingMode"),
    sscBackground: formData.get("sscBackground"),
    hscBackground: formData.get("hscBackground"),
    achievements,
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
      headline: parsed.data.headline || null,
      experienceYears: parsed.data.experienceYears,
      expectedSalaryMin: parsed.data.expectedSalaryMin,
      teachingMode: parsed.data.teachingMode || null,
      sscBackground: parsed.data.sscBackground || null,
      hscBackground: parsed.data.hscBackground || null,
      achievements: parsed.data.achievements,
      bio: parsed.data.bio || null,
      preferredAreas: parsed.data.preferredAreas,
      preferredSubjects: parsed.data.preferredSubjects,
      preferredClasses: parsed.data.preferredClasses,
      portfolioEnabled: parsed.data.portfolioEnabled,
    },
  });

  revalidatePath("/tutor");
  revalidatePath("/tutor/profile");
  revalidatePath("/tutors");
  revalidatePath("/tutors/compare");
  revalidatePath(`/tutors/${tutor.profile.username}`);

  return { status: "success", message: "আপনার টিউটর প্রোফাইল ও যোগ্যতা সংরক্ষিত হয়েছে।" };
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

  const idCardFile = formData.get("documentFile");
  if (!(idCardFile instanceof File) || idCardFile.size === 0) {
    return { status: "error", message: "আইডি কার্ড বা এনআইডি ফাইল নির্বাচন করুন।" };
  }

  const liveSelfieFile = formData.get("liveSelfieFile");
  if (!(liveSelfieFile instanceof File) || liveSelfieFile.size === 0 || !liveSelfieFile.type.startsWith("image/")) {
    return {
      status: "error",
      message: "ভেরিফিকেশনের জন্য লাইভ ক্যামেরা দিয়ে নিজের সাম্প্রতিক ছবি (Selfie) তোলা বাধ্যতামূলক।",
    };
  }

  let storedIdDoc: Awaited<ReturnType<typeof savePrivateVerificationFile>> | null = null;
  let storedSelfie: Awaited<ReturnType<typeof savePrivateVerificationFile>> | null = null;
  try {
    storedIdDoc = await savePrivateVerificationFile(idCardFile);
    storedSelfie = await savePrivateVerificationFile(liveSelfieFile);
  } catch (error) {
    if (storedIdDoc) {
      await deletePrivateVerificationFile(storedIdDoc.storageKey);
    }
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
  try {
    await prisma.$transaction(async (transaction) => {
      await transaction.tutorVerificationDocument.createMany({
        data: [
          {
            tutorProfileId: tutor.profile.id,
            documentType,
            storageKey: storedIdDoc.storageKey,
            mimeType: storedIdDoc.mimeType,
            sizeBytes: storedIdDoc.sizeBytes,
            originalFilename: storedIdDoc.originalFilename,
          },
          {
            tutorProfileId: tutor.profile.id,
            documentType: "LIVE_SELFIE",
            storageKey: storedSelfie.storageKey,
            mimeType: storedSelfie.mimeType,
            sizeBytes: storedSelfie.sizeBytes,
            originalFilename: storedSelfie.originalFilename,
          },
        ],
      });

      await transaction.tutorProfile.update({
        where: { id: tutor.profile.id },
        data: {
          verificationStatus: "PENDING",
          verificationNote: null,
        },
      });
    });
  } catch {
    await Promise.all([
      deletePrivateVerificationFile(storedIdDoc.storageKey),
      deletePrivateVerificationFile(storedSelfie.storageKey),
    ]);
    return {
      status: "error",
      message: "ভেরিফিকেশন তথ্য সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
    };
  }

  revalidatePath("/tutor");
  revalidatePath("/tutor/verification");
  revalidatePath("/admin/verifications");

  return {
    status: "success",
    message: "আপনার আইডি কার্ড ও লাইভ ক্যামেরা ছবি প্রাইভেট স্টোরেজে নিরাপদে জমা হয়েছে।",
  };
}
