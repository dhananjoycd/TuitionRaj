import "server-only";
import { createHmac } from "node:crypto";
import { getServerEnvironment } from "@/lib/env";
import { getPrisma } from "@/lib/prisma";

export async function consumeScopedRateLimit(
  scope: string,
  subject: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const prisma = getPrisma();
  const { AUTH_SECRET } = getServerEnvironment();
  const subjectHash = createHmac("sha256", AUTH_SECRET)
    .update(`${scope}:${subject}`)
    .digest("hex");
  const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
  const result = await prisma.requestRateLimit.upsert({
    where: { subjectHash_windowStart: { subjectHash, windowStart } },
    create: { subjectHash, windowStart, count: 1 },
    update: { count: { increment: 1 } },
    select: { count: true },
  });
  return result.count <= limit;
}
