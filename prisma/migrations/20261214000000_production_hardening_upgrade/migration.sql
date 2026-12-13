-- CreateEnum
CREATE TYPE "TelegramDeliveryStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- AlterEnum
ALTER TYPE "ApplicationStatus" ADD VALUE 'TUTOR_WITHDRAWN';
ALTER TYPE "ApplicationStatus" ADD VALUE 'TUITION_CANCELLED';

-- AlterTable
ALTER TABLE "AdminAuditLog" ADD COLUMN "details" TEXT;

-- AlterTable
ALTER TABLE "GuardianRequest"
ADD COLUMN "creditCost" INTEGER,
ADD COLUMN "exactAddress" TEXT,
ADD COLUMN "guardianEditNote" TEXT,
ADD COLUMN "maxSelectedTutors" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "moderationNote" TEXT,
ADD COLUMN "requestedTutorUsername" TEXT,
ADD COLUMN "telegramAttemptedAt" TIMESTAMP(3),
ADD COLUMN "telegramDeliveryStatus" "TelegramDeliveryStatus" NOT NULL DEFAULT 'PENDING',
ADD COLUMN "telegramLastError" TEXT,
ADD COLUMN "telegramMessageId" TEXT,
ADD CONSTRAINT "GuardianRequest_maxSelectedTutors_positive" CHECK ("maxSelectedTutors" >= 1),
ADD CONSTRAINT "GuardianRequest_creditCost_non_negative" CHECK ("creditCost" IS NULL OR "creditCost" >= 0);

-- AlterTable
ALTER TABLE "PaymentSubmission"
ADD COLUMN "issueNote" TEXT,
ADD COLUMN "issueReportedAt" TIMESTAMP(3),
ADD COLUMN "packageId" TEXT;

-- AlterTable
ALTER TABLE "TuitionApplication"
ADD COLUMN "contactUnlockedAt" TIMESTAMP(3),
ADD COLUMN "contactUnlockedById" TEXT,
ADD COLUMN "reviewNote" TEXT;

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TutorReview" (
    "id" TEXT NOT NULL,
    "tutorProfileId" TEXT NOT NULL,
    "guardianRequestId" TEXT,
    "reviewerName" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TutorReview_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "TutorReview_rating_range" CHECK ("rating" >= 1 AND "rating" <= 5)
);

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_expiresAt_idx" ON "PasswordResetToken"("userId", "expiresAt");

-- CreateIndex
CREATE INDEX "TutorReview_tutorProfileId_isPublished_createdAt_idx" ON "TutorReview"("tutorProfileId", "isPublished", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_action_createdAt_idx" ON "AdminAuditLog"("action", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_createdAt_idx" ON "AdminAuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "TuitionApplication" ADD CONSTRAINT "TuitionApplication_contactUnlockedById_fkey" FOREIGN KEY ("contactUnlockedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TutorReview" ADD CONSTRAINT "TutorReview_tutorProfileId_fkey" FOREIGN KEY ("tutorProfileId") REFERENCES "TutorProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TutorReview" ADD CONSTRAINT "TutorReview_guardianRequestId_fkey" FOREIGN KEY ("guardianRequestId") REFERENCES "GuardianRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
