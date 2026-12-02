import "server-only";
import { createHmac } from "node:crypto";
import { getServerEnvironment } from "@/lib/env";
import { getPrisma } from "@/lib/prisma";

const attemptLimit = 5;
const attemptWindowMs = 15 * 60 * 1000;

export async function consumeAdminLoginAttempt(email: string, address: string) {
  const prisma = getPrisma();
  const { AUTH_SECRET } = getServerEnvironment();
  const subjectHash = createHmac("sha256", AUTH_SECRET)
    .update(`admin-login:${email.toLowerCase()}:${address}`)
    .digest("hex");
  const windowStart = new Date(Math.floor(Date.now() / attemptWindowMs) * attemptWindowMs);
  const result = await prisma.requestRateLimit.upsert({
    where: { subjectHash_windowStart: { subjectHash, windowStart } },
    create: { subjectHash, windowStart, count: 1 },
    update: { count: { increment: 1 } },
    select: { count: true },
  });
  return result.count <= attemptLimit;
}
