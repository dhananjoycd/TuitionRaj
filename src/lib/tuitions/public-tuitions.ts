import "server-only";
import { getPrisma } from "@/lib/prisma";
import { getAreaLabel, isRajshahiArea } from "@/lib/areas";

export interface PublicTuitionDto {
  id: string;
  referenceCode: string;
  areaCode: string;
  areaLabel: string;
  classLevel: string;
  curriculum: string | null;
  subjects: string[];
  scheduleDays: string[];
  scheduleDetails: string | null;
  budgetRange: string | null;
  createdAtIso: string;
}

export interface PublicTuitionQueryResult {
  items: PublicTuitionDto[];
  unavailable: boolean;
}

/**
 * Fetches published tuition opportunities with a strict public-field allowlist.
 * Private guardian fields (phone, name, internal notes, submission keys) are never selected.
 */
export async function getPublishedTuitions(options?: {
  limit?: number;
  area?: string;
}): Promise<PublicTuitionQueryResult> {
  const limit = Math.min(Math.max(options?.limit ?? 4, 1), 24);
  const areaFilter = options?.area && isRajshahiArea(options.area) ? options.area : undefined;

  if (!process.env.DATABASE_URL) {
    return { items: [], unavailable: true };
  }

  try {
    const prisma = getPrisma();
    const rows = await prisma.guardianRequest.findMany({
      where: {
        status: "PUBLISHED",
        ...(areaFilter ? { area: areaFilter } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        referenceCode: true,
        area: true,
        classLevel: true,
        curriculum: true,
        subjects: true,
        scheduleDays: true,
        scheduleDetails: true,
        budgetRange: true,
        createdAt: true,
      },
    });

    return {
      unavailable: false,
      items: rows.map((row) => ({
        id: row.id,
        referenceCode: row.referenceCode,
        areaCode: row.area,
        areaLabel: getAreaLabel(row.area),
        classLevel: row.classLevel,
        curriculum: row.curriculum,
        subjects: row.subjects,
        scheduleDays: row.scheduleDays,
        scheduleDetails: row.scheduleDetails,
        budgetRange: row.budgetRange,
        createdAtIso: row.createdAt.toISOString(),
      })),
    };
  } catch {
    return { items: [], unavailable: true };
  }
}
