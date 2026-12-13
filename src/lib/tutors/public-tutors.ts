import "server-only";
import { getAreaLabel, isRajshahiArea } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";
import { resolvePublicProfilePhotoUrl } from "@/lib/storage/r2-client";

export interface PublicTutorReviewDto {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  createdAtIso: string;
}

export interface PublicTutorDto {
  username: string;
  fullName: string;
  profilePhotoUrl: string | null;
  headline: string | null;
  institution: string;
  department: string | null;
  academicYear: string | null;
  experienceYears: number;
  expectedSalaryMin: number | null;
  teachingMode: string | null;
  sscBackground: string | null;
  hscBackground: string | null;
  achievements: string[];
  bio: string | null;
  preferredAreas: string[];
  preferredAreaLabels: string[];
  preferredSubjects: string[];
  preferredClasses: string[];
  verifiedAtIso: string | null;
  reviews: PublicTutorReviewDto[];
  averageRating: number | null;
}

const publicTutorSelect = {
  username: true,
  fullName: true,
  profilePhotoKey: true,
  headline: true,
  institution: true,
  department: true,
  academicYear: true,
  experienceYears: true,
  expectedSalaryMin: true,
  teachingMode: true,
  sscBackground: true,
  hscBackground: true,
  achievements: true,
  bio: true,
  preferredAreas: true,
  preferredSubjects: true,
  preferredClasses: true,
  verifiedAt: true,
  reviews: {
    where: { isPublished: true },
    orderBy: { createdAt: "desc" as const },
    take: 10,
    select: {
      id: true,
      reviewerName: true,
      rating: true,
      comment: true,
      createdAt: true,
    },
  },
} as const;

type SelectedTutorRow = {
  username: string;
  fullName: string;
  profilePhotoKey: string | null;
  headline: string | null;
  institution: string;
  department: string | null;
  academicYear: string | null;
  experienceYears: number;
  expectedSalaryMin: number | null;
  teachingMode: string | null;
  sscBackground: string | null;
  hscBackground: string | null;
  achievements: string[];
  bio: string | null;
  preferredAreas: string[];
  preferredSubjects: string[];
  preferredClasses: string[];
  verifiedAt: Date | null;
  reviews: Array<{
    id: string;
    reviewerName: string;
    rating: number;
    comment: string;
    createdAt: Date;
  }>;
};

function mapTutorDto(row: SelectedTutorRow): PublicTutorDto {
  const reviews: PublicTutorReviewDto[] = row.reviews.map((review) => ({
    id: review.id,
    reviewerName: review.reviewerName,
    rating: review.rating,
    comment: review.comment,
    createdAtIso: review.createdAt.toISOString(),
  }));
  const averageRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toFixed(1))
      : null;

  return {
    username: row.username,
    fullName: row.fullName,
    profilePhotoUrl: resolvePublicProfilePhotoUrl(row.profilePhotoKey),
    headline: row.headline,
    institution: row.institution,
    department: row.department,
    academicYear: row.academicYear,
    experienceYears: row.experienceYears,
    expectedSalaryMin: row.expectedSalaryMin,
    teachingMode: row.teachingMode,
    sscBackground: row.sscBackground,
    hscBackground: row.hscBackground,
    achievements: row.achievements,
    bio: row.bio,
    preferredAreas: row.preferredAreas,
    preferredAreaLabels: row.preferredAreas.map(getAreaLabel),
    preferredSubjects: row.preferredSubjects,
    preferredClasses: row.preferredClasses,
    verifiedAtIso: row.verifiedAt ? row.verifiedAt.toISOString() : null,
    reviews,
    averageRating,
  };
}

/**
 * Fetches verified, portfolio-enabled tutors using a strict public-field allowlist.
 * Private tutor phone, email, verification documents, and admin notes are never selected.
 */
export async function getVerifiedPublicTutors(options?: {
  area?: string;
  subject?: string;
  query?: string;
  usernames?: string[];
  limit?: number;
}): Promise<PublicTutorDto[]> {
  if (!process.env.DATABASE_URL) return [];

  const limit = Math.min(Math.max(options?.limit ?? 24, 1), 36);
  const areaFilter = options?.area && isRajshahiArea(options.area) ? options.area : undefined;
  const subjectFilter = options?.subject?.trim() || undefined;
  const search = options?.query?.trim() || undefined;
  const usernames = options?.usernames
    ?.map((u) => u.trim().toLowerCase())
    .filter((u) => /^[a-z0-9-]{3,24}$/.test(u))
    .slice(0, 3);

  try {
    const prisma = getPrisma();
    const rows = await prisma.tutorProfile.findMany({
      where: {
        portfolioEnabled: true,
        verificationStatus: "APPROVED",
        ...(areaFilter ? { preferredAreas: { has: areaFilter } } : {}),
        ...(subjectFilter ? { preferredSubjects: { has: subjectFilter } } : {}),
        ...(usernames && usernames.length > 0 ? { username: { in: usernames } } : {}),
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: "insensitive" } },
                { institution: { contains: search, mode: "insensitive" } },
                { department: { contains: search, mode: "insensitive" } },
                { headline: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ experienceYears: "desc" }, { verifiedAt: "desc" }],
      take: limit,
      select: publicTutorSelect,
    });

    return rows.map(mapTutorDto);
  } catch {
    return [];
  }
}

export async function getVerifiedPublicTutorByUsername(
  username: string,
): Promise<PublicTutorDto | null> {
  const clean = username.trim().toLowerCase();
  if (!/^[a-z0-9-]{3,24}$/.test(clean) || !process.env.DATABASE_URL) {
    return null;
  }

  try {
    const prisma = getPrisma();
    const row = await prisma.tutorProfile.findFirst({
      where: {
        username: clean,
        portfolioEnabled: true,
        verificationStatus: "APPROVED",
      },
      select: publicTutorSelect,
    });
    return row ? mapTutorDto(row) : null;
  } catch {
    return null;
  }
}
