import "server-only";
import { redirect } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

export async function requireAdminPermission(permission: "REQUEST_REVIEW" | "VERIFICATION_REVIEW" | "FINANCE_REVIEW" | "APPLICATION_REVIEW") {
  const session = await auth();
  if (!session?.user?.id) redirect("/admin/sign-in");

  const prisma = getPrisma();
  const reviewer = await prisma.user.findFirst({
    where: {
      id: session.user.id,
      role: UserRole.ADMIN,
      mfaEnabled: true,
      permissions: { some: { permission } },
    },
    select: { id: true, email: true },
  });

  if (!reviewer) redirect("/admin/sign-in?error=access");
  return reviewer;
}
