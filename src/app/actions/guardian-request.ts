"use server";

import { headers } from "next/headers";
import { Prisma } from "@/generated/prisma/client";
import { resolveClientIdentity } from "@/lib/client-ip";
import { consumeGuardianRequestLimit } from "@/lib/guardian-requests/rate-limit";
import { createRequestReference } from "@/lib/guardian-requests/reference";
import { guardianRequestSchema } from "@/lib/guardian-requests/schema";
import { getPrisma } from "@/lib/prisma";

export type GuardianRequestActionState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string[]> }
  | { status: "success"; referenceCode: string };

export async function submitGuardianRequest(
  _previousState: GuardianRequestActionState,
  formData: FormData,
): Promise<GuardianRequestActionState> {
  const prisma = getPrisma();
  if (String(formData.get("website") ?? "").trim()) {
    return { status: "error", message: "অনুরোধটি গ্রহণ করা যায়নি। আবার চেষ্টা করুন।" };
  }

  const parsed = guardianRequestSchema.safeParse({
    submissionKey: formData.get("submissionKey"),
    guardianName: formData.get("guardianName"),
    contactPhone: formData.get("contactPhone"),
    exactAddress: formData.get("exactAddress"),
    classLevel: formData.get("classLevel"),
    curriculum: formData.get("curriculum"),
    subjects: formData.getAll("subjects"),
    area: formData.get("area"),
    scheduleDays: formData.getAll("scheduleDays"),
    scheduleDetails: formData.get("scheduleDetails"),
    budgetRange: formData.get("budgetRange"),
    additionalNotes: formData.get("additionalNotes"),
    requestedTutorUsername: formData.get("requestedTutorUsername"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "তথ্যগুলো দেখে ঠিক করে আবার চেষ্টা করুন।",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const existingRequest = await prisma.guardianRequest.findUnique({
    where: { submissionKey: parsed.data.submissionKey },
    select: { referenceCode: true },
  });

  if (existingRequest) {
    return { status: "success", referenceCode: existingRequest.referenceCode };
  }

  const headerList = await headers();
  const clientAddress = resolveClientIdentity(headerList);

  const allowed = await consumeGuardianRequestLimit(clientAddress);
  if (!allowed) {
    return { status: "error", message: "এখন অনেক অনুরোধ জমা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const request = await prisma.guardianRequest.create({
        data: {
          ...parsed.data,
          referenceCode: createRequestReference(),
          guardianName: parsed.data.guardianName || null,
          exactAddress: parsed.data.exactAddress || null,
          curriculum: parsed.data.curriculum || null,
          scheduleDetails: parsed.data.scheduleDetails || null,
          budgetRange: parsed.data.budgetRange || null,
          additionalNotes: parsed.data.additionalNotes || null,
          requestedTutorUsername: parsed.data.requestedTutorUsername || null,
        },
        select: { referenceCode: true },
      });

      return { status: "success", referenceCode: request.referenceCode };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const duplicate = await prisma.guardianRequest.findUnique({
          where: { submissionKey: parsed.data.submissionKey },
          select: { referenceCode: true },
        });
        if (duplicate) return { status: "success", referenceCode: duplicate.referenceCode };
        continue;
      }
      return { status: "error", message: "অনুরোধ জমা হয়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
    }
  }

  return { status: "error", message: "অনুরোধ জমা হয়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
}
