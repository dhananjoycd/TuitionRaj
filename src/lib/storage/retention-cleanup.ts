import "server-only";
import { getPrisma } from "@/lib/prisma";
import {
  deletePrivateVerificationFile,
  listStoredPrivateObjects,
} from "@/lib/storage/private-storage";

export function getVerificationDocRetentionDays(): number {
  const raw = Number.parseInt(process.env.VERIFICATION_DOC_RETENTION_DAYS ?? "90", 10);
  if (!Number.isSafeInteger(raw) || raw < 0) return 90;
  return raw;
}

export interface StorageCleanupReport {
  dryRun: boolean;
  retentionDays: number;
  orphanedScanned: number;
  orphanedDeleted: number;
  expiredDocsFound: number;
  expiredDocsDeleted: number;
}

/**
 * Removes:
 * 1) Orphaned files in private verification storage older than 1 hour not linked to any TutorVerificationDocument row.
 * 2) Expired verification documents older than VERIFICATION_DOC_RETENTION_DAYS for finalized profiles (APPROVED/REJECTED).
 */
export async function runVerificationStorageCleanup(options?: {
  dryRun?: boolean;
  orphanGraceMinutes?: number;
}): Promise<StorageCleanupReport> {
  const dryRun = options?.dryRun ?? false;
  const orphanGraceMs = Math.max(1, options?.orphanGraceMinutes ?? 60) * 60 * 1000;
  const retentionDays = getVerificationDocRetentionDays();
  const prisma = getPrisma();

  const storedObjects = await listStoredPrivateObjects();
  const dbDocs = await prisma.tutorVerificationDocument.findMany({
    select: { storageKey: true },
  });
  const knownKeys = new Set(dbDocs.map((doc) => doc.storageKey));

  const cutoffOrphanTime = Date.now() - orphanGraceMs;
  let orphanedDeleted = 0;

  for (const obj of storedObjects) {
    if (!knownKeys.has(obj.storageKey) && obj.lastModified.getTime() < cutoffOrphanTime) {
      orphanedDeleted += 1;
      if (!dryRun) {
        await deletePrivateVerificationFile(obj.storageKey);
      }
    }
  }

  let expiredDocsFound = 0;
  let expiredDocsDeleted = 0;

  if (retentionDays > 0) {
    const retentionCutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
    const expiredDocs = await prisma.tutorVerificationDocument.findMany({
      where: {
        uploadedAt: { lt: retentionCutoff },
        tutorProfile: {
          verificationStatus: { in: ["APPROVED", "REJECTED"] },
        },
      },
      select: { id: true, storageKey: true },
      take: 250,
    });

    expiredDocsFound = expiredDocs.length;
    if (!dryRun && expiredDocs.length > 0) {
      for (const doc of expiredDocs) {
        await deletePrivateVerificationFile(doc.storageKey);
      }
      const deleted = await prisma.tutorVerificationDocument.deleteMany({
        where: { id: { in: expiredDocs.map((doc) => doc.id) } },
      });
      expiredDocsDeleted = deleted.count;
    } else {
      expiredDocsDeleted = expiredDocsFound;
    }
  }

  return {
    dryRun,
    retentionDays,
    orphanedScanned: storedObjects.length,
    orphanedDeleted,
    expiredDocsFound,
    expiredDocsDeleted,
  };
}
