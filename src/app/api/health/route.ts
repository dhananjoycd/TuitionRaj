import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { getR2Config } from "@/lib/storage/r2-client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL?.trim());
  const hasAuthSecret = (process.env.AUTH_SECRET?.trim().length ?? 0) >= 32;
  const hasMfaKey = Boolean(process.env.MFA_ENCRYPTION_KEY?.trim());
  const envOk = hasDatabaseUrl && hasAuthSecret && hasMfaKey;

  let dbOk = false;
  if (hasDatabaseUrl) {
    try {
      const prisma = getPrisma();
      await prisma.$queryRaw`SELECT 1`;
      dbOk = true;
    } catch {
      dbOk = false;
    }
  }

  const healthy = envOk && dbOk;
  const r2Configured = getR2Config() !== null;

  return NextResponse.json(
    {
      status: healthy ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      checks: {
        database: dbOk ? "ok" : "error",
        env: envOk ? "ok" : "missing",
        storageMode: r2Configured ? "r2" : "local",
        telegramConfigured: Boolean(
          process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHANNEL_ID?.trim(),
        ),
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store, private" },
    },
  );
}
