import "server-only";
import { createHmac } from "node:crypto";
import { getServerEnvironment } from "@/lib/env";
import { getPrisma } from "@/lib/prisma";

const memoryBuckets = new Map<string, { count: number; expiresAt: number }>();

function consumeMemoryFallback(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (memoryBuckets.size > 5000) {
    for (const [k, entry] of memoryBuckets) {
      if (entry.expiresAt <= now) memoryBuckets.delete(k);
    }
  }
  const existing = memoryBuckets.get(key);
  if (!existing || existing.expiresAt <= now) {
    memoryBuckets.set(key, { count: 1, expiresAt: now + windowMs });
    return true;
  }
  existing.count += 1;
  return existing.count <= limit;
}

export async function consumeScopedRateLimit(
  scope: string,
  subject: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  const { AUTH_SECRET } = getServerEnvironment();
  const subjectHash = createHmac("sha256", AUTH_SECRET)
    .update(`${scope}:${subject}`)
    .digest("hex");

  const memoryAllowed = consumeMemoryFallback(subjectHash, limit, windowMs);
  if (!memoryAllowed) {
    return false;
  }

  try {
    const prisma = getPrisma();
    const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
    const result = await prisma.requestRateLimit.upsert({
      where: { subjectHash_windowStart: { subjectHash, windowStart } },
      create: { subjectHash, windowStart, count: 1 },
      update: { count: { increment: 1 } },
      select: { count: true },
    });
    return result.count <= limit;
  } catch {
    // In-memory throttle already enforced above if DB is momentarily unavailable.
    return memoryAllowed;
  }
}
