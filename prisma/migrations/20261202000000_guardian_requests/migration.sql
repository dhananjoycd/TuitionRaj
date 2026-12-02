-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'TUTOR');

-- CreateEnum
CREATE TYPE "GuardianRequestStatus" AS ENUM ('PENDING_REVIEW', 'CLARIFICATION_REQUESTED', 'PUBLISHED', 'REJECTED', 'CLOSED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'TUTOR',
    "mfaSecretEncrypted" TEXT,
    "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,
    "lastMfaCounter" BIGINT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminPermissionGrant" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "permission" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminPermissionGrant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GuardianRequest" (
    "id" TEXT NOT NULL,
    "referenceCode" TEXT NOT NULL,
    "submissionKey" TEXT NOT NULL,
    "guardianName" TEXT,
    "contactPhone" TEXT NOT NULL,
    "classLevel" TEXT NOT NULL,
    "curriculum" TEXT,
    "subjects" TEXT[],
    "area" TEXT NOT NULL,
    "scheduleDays" TEXT[],
    "scheduleDetails" TEXT,
    "budgetRange" TEXT,
    "additionalNotes" TEXT,
    "adminContactedAt" TIMESTAMP(3),
    "adminContactedById" TEXT,
    "status" "GuardianRequestStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GuardianRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminAuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RequestRateLimit" (
    "id" TEXT NOT NULL,
    "subjectHash" TEXT NOT NULL,
    "windowStart" TIMESTAMP(3) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RequestRateLimit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminSetupChallenge" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "mfaSecretEncrypted" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminSetupChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "AdminPermissionGrant_permission_userId_idx" ON "AdminPermissionGrant"("permission", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "AdminPermissionGrant_userId_permission_key" ON "AdminPermissionGrant"("userId", "permission");

-- CreateIndex
CREATE UNIQUE INDEX "GuardianRequest_referenceCode_key" ON "GuardianRequest"("referenceCode");

-- CreateIndex
CREATE UNIQUE INDEX "GuardianRequest_submissionKey_key" ON "GuardianRequest"("submissionKey");

-- CreateIndex
CREATE INDEX "GuardianRequest_status_createdAt_idx" ON "GuardianRequest"("status", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_resourceType_resourceId_createdAt_idx" ON "AdminAuditLog"("resourceType", "resourceId", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAuditLog_actorId_createdAt_idx" ON "AdminAuditLog"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "RequestRateLimit_windowStart_idx" ON "RequestRateLimit"("windowStart");

-- CreateIndex
CREATE UNIQUE INDEX "RequestRateLimit_subjectHash_windowStart_key" ON "RequestRateLimit"("subjectHash", "windowStart");

-- CreateIndex
CREATE UNIQUE INDEX "AdminSetupChallenge_tokenHash_key" ON "AdminSetupChallenge"("tokenHash");

-- CreateIndex
CREATE INDEX "AdminSetupChallenge_expiresAt_idx" ON "AdminSetupChallenge"("expiresAt");

-- AddForeignKey
ALTER TABLE "AdminPermissionGrant" ADD CONSTRAINT "AdminPermissionGrant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GuardianRequest" ADD CONSTRAINT "GuardianRequest_adminContactedById_fkey" FOREIGN KEY ("adminContactedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdminAuditLog" ADD CONSTRAINT "AdminAuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
