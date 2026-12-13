import { NextResponse } from "next/server";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";
import { runVerificationStorageCleanup } from "@/lib/storage/retention-cleanup";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const prisma = getPrisma();
  const admin = await prisma.user.findFirst({
    where: {
      id: session.user.id,
      role: UserRole.ADMIN,
      mfaEnabled: true,
      permissions: { some: { permission: "VERIFICATION_REVIEW" } },
    },
    select: { id: true },
  });

  if (!admin) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const dryRun = url.searchParams.get("dryRun") === "true";

  const report = await runVerificationStorageCleanup({ dryRun });

  await prisma.adminAuditLog.create({
    data: {
      actorId: admin.id,
      action: dryRun ? "VERIFICATION_STORAGE_CLEANUP_DRY_RUN" : "VERIFICATION_STORAGE_CLEANUP",
      resourceType: "SYSTEM_STORAGE",
      resourceId: "private-verification",
      details: `Orphans deleted: ${report.orphanedDeleted}, Expired deleted: ${report.expiredDocsDeleted}, Retention: ${report.retentionDays}d`,
    },
  });

  return NextResponse.json(report, {
    status: 200,
    headers: { "Cache-Control": "no-store, private" },
  });
}
