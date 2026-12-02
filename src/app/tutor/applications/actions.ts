"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { requireTutor } from "@/lib/require-tutor";
import { releaseReservedCredits } from "@/lib/wallet/ledger";

export async function withdrawTutorApplication(formData: FormData) {
  const tutor = await requireTutor();
  const applicationId = String(formData.get("applicationId") ?? "");
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(applicationId)) return;

  const prisma = getPrisma();
  await prisma.$transaction(
    async (tx) => {
      const app = await tx.tuitionApplication.findFirst({
        where: { id: applicationId, tutorUserId: tutor.id, status: "APPLIED" },
        select: { id: true, creditsReserved: true },
      });
      if (!app) return;

      const updated = await tx.tuitionApplication.updateMany({
        where: { id: app.id, tutorUserId: tutor.id, status: "APPLIED" },
        data: { status: "WITHDRAWN" },
      });

      if (updated.count === 1 && app.creditsReserved > 0) {
        await releaseReservedCredits(tx, {
          userId: tutor.id,
          credits: app.creditsReserved,
          idempotencyKey: `app-release:${app.id}`,
          applicationId: app.id,
          reason: "টিউটর আবেদন প্রত্যাহার করেছেন",
          actorId: tutor.id,
        });
      }
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );

  revalidatePath("/tutor/applications");
  revalidatePath("/tutor/wallet");
  revalidatePath("/admin/applications");
}
