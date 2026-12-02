import { createHmac } from "node:crypto";
import { getServerEnvironment } from "@/lib/env";
import { getPrisma } from "@/lib/prisma";

const requestLimit = Number(process.env.GUARDIAN_REQUEST_RATE_LIMIT ?? 5);
const requestWindowMilliseconds = Number(process.env.GUARDIAN_REQUEST_RATE_WINDOW_SECONDS ?? 3600) * 1000;

if (!Number.isSafeInteger(requestLimit) || requestLimit < 1 || !Number.isSafeInteger(requestWindowMilliseconds) || requestWindowMilliseconds < 1000) {
  throw new Error("Guardian request rate limit configuration is invalid.");
}

export async function consumeGuardianRequestLimit(clientAddress: string) {
  const prisma = getPrisma();
  const { AUTH_SECRET } = getServerEnvironment();
  const subjectHash = createHmac("sha256", AUTH_SECRET).update(clientAddress).digest("hex");
  const windowStart = new Date(
    Math.floor(Date.now() / requestWindowMilliseconds) * requestWindowMilliseconds,
  );

  const limit = await prisma.requestRateLimit.upsert({
    where: { subjectHash_windowStart: { subjectHash, windowStart } },
    create: { subjectHash, windowStart, count: 1 },
    update: { count: { increment: 1 } },
    select: { count: true },
  });

  return limit.count <= requestLimit;
}
