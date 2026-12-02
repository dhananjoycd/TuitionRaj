"use server";

import { revalidatePath } from "next/cache";
import { requireRequestReviewer } from "@/lib/require-request-reviewer";
import { getPrisma } from "@/lib/prisma";

export async function markGuardianContacted(formData: FormData) {
  const reviewer = await requireRequestReviewer();
  const prisma = getPrisma();
  const requestId = String(formData.get("requestId") ?? "");
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(requestId)) return;

  await prisma.$transaction(async (transaction) => {
    const update = await transaction.guardianRequest.updateMany({
      where: { id: requestId, status: "PENDING_REVIEW", adminContactedAt: null },
      data: { adminContactedAt: new Date(), adminContactedById: reviewer.id },
    });

    if (update.count === 1) {
      await transaction.adminAuditLog.create({
        data: {
          actorId: reviewer.id,
          action: "GUARDIAN_CONTACTED_BY_PHONE",
          resourceType: "GUARDIAN_REQUEST",
          resourceId: requestId,
        },
      });
    }
  });

  revalidatePath("/admin/requests");
}

export async function adminSignOut() {
  const reviewer = await requireRequestReviewer();
  const prisma = getPrisma();
  await prisma.adminAuditLog.create({
    data: {
      actorId: reviewer.id,
      action: "ADMIN_SIGN_OUT",
      resourceType: "USER",
      resourceId: reviewer.id,
    },
  });

  const { signOut } = await import("@/auth");
  await signOut({ redirectTo: "/admin/sign-in" });
}
