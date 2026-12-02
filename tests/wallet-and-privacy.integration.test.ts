import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { getPublishedTuitions } from "@/lib/tuitions/public-tuitions";
import {
  captureReservedCredits,
  creditWalletIdempotent,
  releaseReservedCredits,
  reserveCreditsForApplication,
} from "@/lib/wallet/ledger";

function loadLocalDatabaseEnv() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const raw = readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadLocalDatabaseEnv();

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("PostgreSQL Wallet Ledger & Privacy Integration Tests", () => {
  const suffix = randomUUID().slice(0, 8);
  let testUserId = "";
  let pendingReqId = "";
  let publishedReqId = "";

  beforeAll(async () => {
    const prisma = getPrisma();
    const user = await prisma.user.create({
      data: {
        email: `vitest-${suffix}@example.com`,
        passwordHash: "not-a-login-hash",
        role: "TUTOR",
      },
      select: { id: true },
    });
    testUserId = user.id;

    const pending = await prisma.guardianRequest.create({
      data: {
        referenceCode: `TR-TEST-P-${suffix}`,
        submissionKey: randomUUID(),
        guardianName: "Private Pending Guardian",
        contactPhone: "01799999999",
        classLevel: "৬ষ্ঠ–৮ম শ্রেণি",
        subjects: ["গণিত"],
        area: "Uposhohor",
        scheduleDays: ["শনিবার"],
        additionalNotes: "Secret address info",
        status: "PENDING_REVIEW",
      },
      select: { id: true },
    });
    pendingReqId = pending.id;

    const published = await prisma.guardianRequest.create({
      data: {
        referenceCode: `TR-TEST-L-${suffix}`,
        submissionKey: randomUUID(),
        guardianName: "Private Published Guardian",
        contactPhone: "01888888888",
        classLevel: "৯ম–১০ম শ্রেণি",
        subjects: ["পদার্থবিজ্ঞান"],
        area: "Kazla",
        scheduleDays: ["রবিবার"],
        budgetRange: "৫০০০ টাকা",
        additionalNotes: "House 42 Road 3 Private",
        status: "PUBLISHED",
      },
      select: { id: true },
    });
    publishedReqId = published.id;
  });

  afterAll(async () => {
    const prisma = getPrisma();
    if (testUserId) {
      const wallet = await prisma.walletAccount.findUnique({
        where: { userId: testUserId },
        select: { id: true },
      });
      if (wallet) {
        await prisma.walletLedgerEntry.deleteMany({ where: { walletAccountId: wallet.id } });
        await prisma.walletAccount.delete({ where: { id: wallet.id } });
      }
      await prisma.user.delete({ where: { id: testUserId } });
    }
    if (pendingReqId || publishedReqId) {
      await prisma.guardianRequest.deleteMany({
        where: { id: { in: [pendingReqId, publishedReqId].filter(Boolean) } },
      });
    }
    await prisma.$disconnect();
  });

  it("credits wallet idempotently once only under replay", async () => {
    const prisma = getPrisma();
    const key = `test-topup-${suffix}`;
    const first = await prisma.$transaction((tx) =>
      creditWalletIdempotent(tx, {
        userId: testUserId,
        amount: 50,
        idempotencyKey: key,
        type: "TOP_UP",
        referenceType: "PAYMENT_SUBMISSION",
        referenceId: `pay-${suffix}`,
        reason: "Vitest top-up",
        actorId: testUserId,
      }),
    );
    expect(first.deduplicated).toBe(false);
    expect(first.balanceAfter).toBe(50);

    const replay = await prisma.$transaction((tx) =>
      creditWalletIdempotent(tx, {
        userId: testUserId,
        amount: 50,
        idempotencyKey: key,
        type: "TOP_UP",
        referenceType: "PAYMENT_SUBMISSION",
        referenceId: `pay-${suffix}`,
        reason: "Vitest top-up replay",
        actorId: testUserId,
      }),
    );
    expect(replay.deduplicated).toBe(true);
    expect(replay.balanceAfter).toBe(50);
  });

  it("prevents concurrent double-spend and negative wallet balance", async () => {
    const prisma = getPrisma();
    const attempt = (n: number) =>
      prisma.$transaction(
        (tx) =>
          reserveCreditsForApplication(tx, {
            userId: testUserId,
            credits: 35,
            idempotencyKey: `concurrent-${suffix}-${n}`,
            applicationId: `app-${suffix}-${n}`,
          }),
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );

    const results = await Promise.allSettled([attempt(1), attempt(2)]);
    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const wallet = await prisma.walletAccount.findUnique({
      where: { userId: testUserId },
      select: { balance: true, reserved: true },
    });
    expect(wallet?.balance).toBe(15);
    expect(wallet?.reserved).toBe(35);
  });

  it("releases and captures reserved credits accurately", async () => {
    const prisma = getPrisma();
    const released = await prisma.$transaction((tx) =>
      releaseReservedCredits(tx, {
        userId: testUserId,
        credits: 15,
        idempotencyKey: `release-${suffix}`,
        applicationId: `app-${suffix}-rel`,
        reason: "Test release",
        actorId: testUserId,
      }),
    );
    expect(released.balanceAfter).toBe(30);
    expect(released.reservedAfter).toBe(20);

    const captured = await prisma.$transaction((tx) =>
      captureReservedCredits(tx, {
        userId: testUserId,
        credits: 20,
        idempotencyKey: `capture-${suffix}`,
        applicationId: `app-${suffix}-cap`,
        actorId: testUserId,
      }),
    );
    expect(captured.balanceAfter).toBe(30);
    expect(captured.reservedAfter).toBe(0);
  });

  it("enforces privacy allowlist on getPublishedTuitions and excludes PENDING_REVIEW", async () => {
    const result = await getPublishedTuitions({ limit: 24 });
    expect(result.unavailable).toBe(false);

    const pendingFound = result.items.find((item) => item.id === pendingReqId);
    expect(pendingFound).toBeUndefined();

    const publishedFound = result.items.find((item) => item.id === publishedReqId);
    expect(publishedFound).toBeDefined();
    expect(publishedFound?.areaLabel).toBe("কাজলা");

    const serialized = JSON.stringify(publishedFound);
    expect(serialized).not.toContain("01888888888");
    expect(serialized).not.toContain("Private Published Guardian");
    expect(serialized).not.toContain("House 42 Road 3 Private");
    expect(serialized).not.toContain("contactPhone");
    expect(serialized).not.toContain("guardianName");
  });
});
