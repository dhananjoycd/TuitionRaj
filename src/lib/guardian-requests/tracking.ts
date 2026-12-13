import "server-only";
import { GuardianRequestStatus, Prisma } from "@/generated/prisma/client";
import { getAreaLabel } from "@/lib/areas";
import { normalizeDigits, normalizeTuitionCode } from "@/lib/guardian-requests/code-format";
import { getPrisma } from "@/lib/prisma";
import { releaseHeldApplicationsForTuitionTx } from "@/lib/wallet/applications";

export interface TrackedGuardianRequestDto {
  referenceCode: string;
  status: GuardianRequestStatus;
  areaLabel: string;
  classLevel: string;
  curriculum: string | null;
  subjects: string[];
  scheduleDays: string[];
  budgetRange: string | null;
  moderationNote: string | null;
  guardianEditNote: string | null;
  applicationCount: number;
  hasSelectedTutor: boolean;
  createdAtIso: string;
  updatedAtIso: string;
}

/**
 * Verifies referenceCode + last 4 digits of guardian's phone number.
 * Never returns contactPhone, guardianName, or exactAddress.
 */
export async function lookupGuardianRequestForTracking(input: {
  referenceCode: string;
  phoneLast4: string;
}): Promise<TrackedGuardianRequestDto | null> {
  const code = normalizeTuitionCode(input.referenceCode);
  const last4 = normalizeDigits(input.phoneLast4).trim();

  if (!/^TR-[A-Z0-9-]{4,24}$/.test(code) || !/^\d{4}$/.test(last4)) {
    return null;
  }

  const prisma = getPrisma();
  const row = await prisma.guardianRequest.findUnique({
    where: { referenceCode: code },
    select: {
      id: true,
      referenceCode: true,
      contactPhone: true,
      status: true,
      area: true,
      classLevel: true,
      curriculum: true,
      subjects: true,
      scheduleDays: true,
      budgetRange: true,
      moderationNote: true,
      guardianEditNote: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { applications: true } },
      applications: {
        where: { status: "SELECTED" },
        select: { id: true },
        take: 1,
      },
    },
  });

  if (!row || !row.contactPhone.endsWith(last4)) {
    return null;
  }

  return {
    referenceCode: row.referenceCode,
    status: row.status,
    areaLabel: getAreaLabel(row.area),
    classLevel: row.classLevel,
    curriculum: row.curriculum,
    subjects: row.subjects,
    scheduleDays: row.scheduleDays,
    budgetRange: row.budgetRange,
    moderationNote: row.moderationNote,
    guardianEditNote: row.guardianEditNote,
    applicationCount: row._count.applications,
    hasSelectedTutor: row.applications.length > 0,
    createdAtIso: row.createdAt.toISOString(),
    updatedAtIso: row.updatedAt.toISOString(),
  };
}

export async function submitGuardianEditRequest(input: {
  referenceCode: string;
  phoneLast4: string;
  editNote: string;
}): Promise<{ ok: boolean; reason?: string }> {
  const code = normalizeTuitionCode(input.referenceCode);
  const last4 = normalizeDigits(input.phoneLast4).trim();
  const note = input.editNote.trim().slice(0, 500);

  if (!/^TR-[A-Z0-9-]{4,24}$/.test(code) || !/^\d{4}$/.test(last4) || note.length < 3) {
    return { ok: false, reason: "INVALID_INPUT" };
  }

  const prisma = getPrisma();
  const existing = await prisma.guardianRequest.findUnique({
    where: { referenceCode: code },
    select: { id: true, contactPhone: true, status: true },
  });
  if (!existing || !existing.contactPhone.endsWith(last4)) {
    return { ok: false, reason: "NOT_FOUND" };
  }

  if (existing.status === "CLOSED" || existing.status === "REJECTED") {
    return { ok: false, reason: "CLOSED" };
  }

  await prisma.guardianRequest.update({
    where: { id: existing.id },
    data: { guardianEditNote: note },
  });

  return { ok: true };
}

export async function cancelGuardianRequestByTracking(input: {
  referenceCode: string;
  phoneLast4: string;
}): Promise<{ ok: boolean; releasedApplications: number; reason?: string }> {
  const code = normalizeTuitionCode(input.referenceCode);
  const last4 = normalizeDigits(input.phoneLast4).trim();

  if (!/^TR-[A-Z0-9-]{4,24}$/.test(code) || !/^\d{4}$/.test(last4)) {
    return { ok: false, releasedApplications: 0, reason: "INVALID_INPUT" };
  }

  const prisma = getPrisma();
  return prisma.$transaction(
    async (tx) => {
      const existing = await tx.guardianRequest.findUnique({
        where: { referenceCode: code },
        select: { id: true, contactPhone: true, status: true },
      });

      if (!existing || !existing.contactPhone.endsWith(last4)) {
        return { ok: false, releasedApplications: 0, reason: "NOT_FOUND" };
      }

      if (existing.status === "CLOSED" || existing.status === "REJECTED") {
        return { ok: false, releasedApplications: 0, reason: "ALREADY_CLOSED" };
      }

      const updated = await tx.guardianRequest.updateMany({
        where: { id: existing.id, status: existing.status },
        data: {
          status: "CLOSED",
          moderationNote: "অভিভাবকের অনুরোধে বাতিল করা হয়েছে।",
        },
      });
      if (updated.count !== 1) {
        return { ok: false, releasedApplications: 0, reason: "CONFLICT" };
      }

      const releasedApplications = await releaseHeldApplicationsForTuitionTx(tx, {
        guardianRequestId: existing.id,
        actorId: null,
        reason: "অভিভাবক টিউশন অনুরোধ বাতিল করায় সংরক্ষিত ক্রেডিট ফেরত",
      });

      return { ok: true, releasedApplications };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}
