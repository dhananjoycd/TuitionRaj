-- CreateEnum
CREATE TYPE "TutorVerificationStatus" AS ENUM ('NOT_SUBMITTED', 'PENDING', 'NEEDS_RESUBMISSION', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'SELECTED', 'REJECTED', 'WITHDRAWN', 'CANCELLED');

-- CreateTable
CREATE TABLE "TutorProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "institution" TEXT NOT NULL,
    "department" TEXT,
    "academicYear" TEXT,
    "bio" TEXT,
    "preferredAreas" TEXT[],
    "preferredSubjects" TEXT[],
    "preferredClasses" TEXT[],
    "portfolioEnabled" BOOLEAN NOT NULL DEFAULT false,
    "verificationStatus" "TutorVerificationStatus" NOT NULL DEFAULT 'NOT_SUBMITTED',
    "verificationNote" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "verifiedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TutorProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TutorVerificationDocument" (
    "id" TEXT NOT NULL,
    "tutorProfileId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "originalFilename" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TutorVerificationDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TuitionApplication" (
    "id" TEXT NOT NULL,
    "guardianRequestId" TEXT NOT NULL,
    "tutorUserId" TEXT NOT NULL,
    "coverNote" TEXT,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'APPLIED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TuitionApplication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TutorProfile_userId_key" ON "TutorProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "TutorProfile_username_key" ON "TutorProfile"("username");

-- CreateIndex
CREATE INDEX "TutorProfile_verificationStatus_updatedAt_idx" ON "TutorProfile"("verificationStatus", "updatedAt");

-- CreateIndex
CREATE INDEX "TutorProfile_portfolioEnabled_verificationStatus_idx" ON "TutorProfile"("portfolioEnabled", "verificationStatus");

-- CreateIndex
CREATE INDEX "TutorVerificationDocument_tutorProfileId_uploadedAt_idx" ON "TutorVerificationDocument"("tutorProfileId", "uploadedAt");

-- CreateIndex
CREATE INDEX "TuitionApplication_tutorUserId_createdAt_idx" ON "TuitionApplication"("tutorUserId", "createdAt");

-- CreateIndex
CREATE INDEX "TuitionApplication_guardianRequestId_status_idx" ON "TuitionApplication"("guardianRequestId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "TuitionApplication_guardianRequestId_tutorUserId_key" ON "TuitionApplication"("guardianRequestId", "tutorUserId");

-- AddForeignKey
ALTER TABLE "TutorProfile" ADD CONSTRAINT "TutorProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TutorProfile" ADD CONSTRAINT "TutorProfile_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TutorVerificationDocument" ADD CONSTRAINT "TutorVerificationDocument_tutorProfileId_fkey" FOREIGN KEY ("tutorProfileId") REFERENCES "TutorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TuitionApplication" ADD CONSTRAINT "TuitionApplication_guardianRequestId_fkey" FOREIGN KEY ("guardianRequestId") REFERENCES "GuardianRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TuitionApplication" ADD CONSTRAINT "TuitionApplication_tutorUserId_fkey" FOREIGN KEY ("tutorUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
