-- AlterTable
ALTER TABLE "TutorProfile" ADD COLUMN     "achievements" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "expectedSalaryMin" INTEGER,
ADD COLUMN     "experienceYears" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "headline" TEXT,
ADD COLUMN     "hscBackground" TEXT,
ADD COLUMN     "profilePhotoKey" TEXT,
ADD COLUMN     "sscBackground" TEXT,
ADD COLUMN     "teachingMode" TEXT;

ALTER TABLE "TutorProfile" ADD CONSTRAINT "TutorProfile_experienceYears_non_negative" CHECK ("experienceYears" >= 0);
