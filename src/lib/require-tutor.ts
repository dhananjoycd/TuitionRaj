import "server-only";
import { redirect } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

export async function requireTutor() {
  const session = await auth();
  if (!session?.user?.id) redirect("/auth/sign-in");

  const prisma = getPrisma();
  const tutor = await prisma.user.findFirst({
    where: { id: session.user.id, role: UserRole.TUTOR },
    select: {
      id: true,
      email: true,
      tutorProfile: {
        select: {
          id: true,
          username: true,
          fullName: true,
          phone: true,
          institution: true,
          department: true,
          academicYear: true,
          profilePhotoKey: true,
          headline: true,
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
          portfolioEnabled: true,
          verificationStatus: true,
          verificationNote: true,
          verifiedAt: true,
        },
      },
    },
  });

  if (!tutor || !tutor.tutorProfile) {
    redirect("/auth/sign-in");
  }

  return {
    id: tutor.id,
    email: tutor.email,
    profile: tutor.tutorProfile,
  };
}
