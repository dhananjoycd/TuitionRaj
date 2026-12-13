import "server-only";
import { redirect } from "next/navigation";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

export async function requireAnyAdmin() {
  const session = await auth();
  if (!session?.user?.id) redirect("/admin/sign-in");

  const prisma = getPrisma();
  const admin = await prisma.user.findFirst({
    where: {
      id: session.user.id,
      role: UserRole.ADMIN,
      mfaEnabled: true,
      permissions: { some: {} },
    },
    select: {
      id: true,
      email: true,
      permissions: { select: { permission: true } },
    },
  });

  if (!admin) redirect("/admin/sign-in?error=access");
  return {
    id: admin.id,
    email: admin.email,
    permissions: admin.permissions.map((grant) => grant.permission),
  };
}
