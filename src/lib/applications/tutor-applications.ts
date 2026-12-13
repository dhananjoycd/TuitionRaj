import "server-only";
import type { ApplicationStatus } from "@/generated/prisma/client";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";

export interface TutorApplicationDto {
  id: string;
  status: ApplicationStatus;
  creditsReserved: number;
  coverNote: string | null;
  reviewNote: string | null;
  contactUnlocked: boolean;
  createdAtIso: string;
  tuition: {
    id: string;
    referenceCode: string;
    areaLabel: string;
    classLevel: string;
    subjects: string[];
    budgetRange: string | null;
  };
  guardianContact: {
    guardianName: string | null;
    contactPhone: string;
    exactAddress: string | null;
  } | null;
}

/**
 * Fetches tutor's own applications with strict DTO allowlisting.
 * guardianPhone and exactAddress are NEVER included unless the application
 * status is SELECTED or contactUnlockedAt is explicitly set by an admin.
 */
export async function getTutorApplicationsDto(tutorUserId: string): Promise<TutorApplicationDto[]> {
  const prisma = getPrisma();

  const apps = await prisma.tuitionApplication.findMany({
    where: { tutorUserId },
    orderBy: { createdAt: "desc" },
    take: 40,
    select: {
      id: true,
      status: true,
      creditsReserved: true,
      coverNote: true,
      reviewNote: true,
      contactUnlockedAt: true,
      createdAt: true,
      guardianRequest: {
        select: {
          id: true,
          referenceCode: true,
          area: true,
          classLevel: true,
          subjects: true,
          budgetRange: true,
        },
      },
    },
  });

  const unlockedAppIds = apps
    .filter((app) => app.status === "SELECTED" || app.contactUnlockedAt !== null)
    .map((app) => app.id);

  const unlockedMap = new Map<
    string,
    { guardianName: string | null; contactPhone: string; exactAddress: string | null }
  >();

  if (unlockedAppIds.length > 0) {
    const unlockedRows = await prisma.tuitionApplication.findMany({
      where: {
        tutorUserId,
        id: { in: unlockedAppIds },
        OR: [{ status: "SELECTED" }, { contactUnlockedAt: { not: null } }],
      },
      select: {
        id: true,
        guardianRequest: {
          select: {
            guardianName: true,
            contactPhone: true,
            exactAddress: true,
          },
        },
      },
    });
    for (const row of unlockedRows) {
      unlockedMap.set(row.id, {
        guardianName: row.guardianRequest.guardianName,
        contactPhone: row.guardianRequest.contactPhone,
        exactAddress: row.guardianRequest.exactAddress,
      });
    }
  }

  return apps.map((app) => {
    const unlockedContact = unlockedMap.get(app.id) ?? null;
    return {
      id: app.id,
      status: app.status,
      creditsReserved: app.creditsReserved,
      coverNote: app.coverNote,
      reviewNote: app.reviewNote,
      contactUnlocked: unlockedContact !== null,
      createdAtIso: app.createdAt.toISOString(),
      tuition: {
        id: app.guardianRequest.id,
        referenceCode: app.guardianRequest.referenceCode,
        areaLabel: getAreaLabel(app.guardianRequest.area),
        classLevel: app.guardianRequest.classLevel,
        subjects: app.guardianRequest.subjects,
        budgetRange: app.guardianRequest.budgetRange,
      },
      guardianContact: unlockedContact,
    };
  });
}
