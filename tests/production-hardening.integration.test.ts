import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getTutorApplicationsDto } from "@/lib/applications/tutor-applications";
import {
  cancelGuardianRequestByTracking,
  lookupGuardianRequestForTracking,
} from "@/lib/guardian-requests/tracking";
import { getPrisma } from "@/lib/prisma";
import {
  applyToTuitionPost,
  reviewTuitionApplicationByAdmin,
  withdrawTutorApplicationTx,
} from "@/lib/wallet/applications";
import { creditWalletIdempotent } from "@/lib/wallet/ledger";
import {
  createPaymentSubmissionServer,
  reviewPaymentSubmissionByAdmin,
} from "@/lib/wallet/payments";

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

describe.skipIf(!hasDb)("Production Hardening PostgreSQL Integration Tests", () => {
  const suffix = randomUUID().slice(0, 8);
  let adminUserId = "";
  let tutorAId = "";
  let tutorBId = "";
  let post1Id = "";
  let post2Id = "";
  let post3Id = "";
  const post3Ref = `TR-T3${suffix.slice(0, 4).toUpperCase()}`;

  beforeAll(async () => {
    const prisma = getPrisma();

    const admin = await prisma.user.create({
      data: {
        email: `admin-hard-${suffix}@example.com`,
        passwordHash: "hash",
        role: "ADMIN",
        mfaEnabled: true,
      },
      select: { id: true },
    });
    adminUserId = admin.id;

    const createTutor = async (tag: string) => {
      const user = await prisma.user.create({
        data: {
          email: `tutor-${tag}-${suffix}@example.com`,
          passwordHash: "hash",
          role: "TUTOR",
          tutorProfile: {
            create: {
              username: `t-${tag}-${suffix}`,
              fullName: `Tutor ${tag}`,
              phone: `017000000${tag === "a" ? "11" : "22"}`,
              institution: "RUET",
              verificationStatus: "APPROVED",
              portfolioEnabled: true,
            },
          },
        },
        select: { id: true },
      });
      await prisma.$transaction((tx) =>
        creditWalletIdempotent(tx, {
          userId: user.id,
          amount: 100,
          idempotencyKey: `seed-${tag}-${suffix}`,
          type: "TOP_UP",
          referenceType: "SEED",
          referenceId: `seed-${tag}-${suffix}`,
          reason: "Test seed",
          actorId: adminUserId,
        }),
      );
      return user.id;
    };

    tutorAId = await createTutor("a");
    tutorBId = await createTutor("b");

    const createPost = async (ref: string) =>
      prisma.guardianRequest.create({
        data: {
          referenceCode: ref,
          submissionKey: randomUUID(),
          guardianName: "গোপন অভিভাবক",
          contactPhone: "01755443322",
          exactAddress: "House 99 Secret Lane, Uposhohor",
          classLevel: "৯ম–১০ম শ্রেণি",
          subjects: ["গণিত"],
          area: "Uposhohor",
          scheduleDays: ["শনিবার"],
          creditCost: 20,
          maxSelectedTutors: 1,
          status: "PUBLISHED",
        },
        select: { id: true },
      });

    post1Id = (await createPost(`TR-T1${suffix.slice(0, 4).toUpperCase()}`)).id;
    post2Id = (await createPost(`TR-T2${suffix.slice(0, 4).toUpperCase()}`)).id;
    post3Id = (await createPost(post3Ref)).id;
  });

  afterAll(async () => {
    const prisma = getPrisma();
    const requestIds = [post1Id, post2Id, post3Id].filter(Boolean);
    const userIds = [tutorAId, tutorBId, adminUserId].filter(Boolean);

    if (requestIds.length > 0) {
      await prisma.tuitionApplication.deleteMany({ where: { guardianRequestId: { in: requestIds } } });
      await prisma.guardianRequest.deleteMany({ where: { id: { in: requestIds } } });
    }
    if (userIds.length > 0) {
      await prisma.adminAuditLog.deleteMany({ where: { actorId: { in: userIds } } });
      await prisma.paymentSubmission.deleteMany({ where: { tutorUserId: { in: userIds } } });
      const wallets = await prisma.walletAccount.findMany({
        where: { userId: { in: userIds } },
        select: { id: true },
      });
      if (wallets.length > 0) {
        await prisma.walletLedgerEntry.deleteMany({
          where: { walletAccountId: { in: wallets.map((w) => w.id) } },
        });
        await prisma.walletAccount.deleteMany({ where: { id: { in: wallets.map((w) => w.id) } } });
      }
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
    await prisma.$disconnect();
  });

  it("prevents concurrent duplicate application double-deduction and enforces privacy until SELECTED", async () => {
    const prisma = getPrisma();

    // Concurrent double-submit by Tutor A on post1
    const results = await Promise.allSettled([
      applyToTuitionPost({ tutorUserId: tutorAId, guardianRequestId: post1Id, coverNote: "1st" }),
      applyToTuitionPost({ tutorUserId: tutorAId, guardianRequestId: post1Id, coverNote: "2nd" }),
    ]);

    const successes = results.filter((r) => r.status === "fulfilled");
    const failures = results.filter((r) => r.status === "rejected");
    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);

    const walletA = await prisma.walletAccount.findUnique({ where: { userId: tutorAId } });
    expect(walletA?.balance).toBe(80);
    expect(walletA?.reserved).toBe(20);

    // Tutor B also applies on post1
    const appB = await applyToTuitionPost({ tutorUserId: tutorBId, guardianRequestId: post1Id, coverNote: "B" });
    expect(appB.creditsReserved).toBe(20);

    // Privacy check BEFORE SELECTED: guardianPhone & exactAddress must be completely stripped
    const tutorAAppsBefore = await getTutorApplicationsDto(tutorAId);
    const appAForPost1 = tutorAAppsBefore.find((a) => a.tuition.id === post1Id);
    expect(appAForPost1?.guardianContact).toBeNull();
    expect(JSON.stringify(tutorAAppsBefore)).not.toContain("01755443322");
    expect(JSON.stringify(tutorAAppsBefore)).not.toContain("House 99 Secret Lane");

    // Admin shortlists Tutor A -> UNDER_REVIEW; withdrawal is locked!
    const appAId = appAForPost1!.id;
    const shortlist = await reviewTuitionApplicationByAdmin({
      reviewerId: adminUserId,
      applicationId: appAId,
      targetStatus: "UNDER_REVIEW",
    });
    expect(shortlist).toMatchObject({ changed: true, status: "UNDER_REVIEW" });

    await expect(
      withdrawTutorApplicationTx({ tutorUserId: tutorAId, applicationId: appAId }),
    ).rejects.toThrow("WITHDRAWAL_LOCKED");

    // Double-click Admin SELECTED on Tutor A: only 1 captures, Tutor B is auto-released!
    const selectResults = await Promise.allSettled([
      reviewTuitionApplicationByAdmin({
        reviewerId: adminUserId,
        applicationId: appAId,
        targetStatus: "SELECTED",
      }),
      reviewTuitionApplicationByAdmin({
        reviewerId: adminUserId,
        applicationId: appAId,
        targetStatus: "SELECTED",
      }),
    ]);

    const changedSelections = selectResults.filter(
      (r) => r.status === "fulfilled" && r.value.changed === true,
    );
    expect(changedSelections).toHaveLength(1);

    // Tutor A: 20 held captured -> balance 80, reserved 0
    const walletAAfter = await prisma.walletAccount.findUnique({ where: { userId: tutorAId } });
    expect(walletAAfter?.balance).toBe(80);
    expect(walletAAfter?.reserved).toBe(0);

    // Tutor B: auto-released -> balance restored to 100, reserved 0, status TUITION_CANCELLED
    const walletBAfter = await prisma.walletAccount.findUnique({ where: { userId: tutorBId } });
    expect(walletBAfter?.balance).toBe(100);
    expect(walletBAfter?.reserved).toBe(0);

    const appBRecord = await prisma.tuitionApplication.findUnique({
      where: { id: appB.applicationId },
      select: { status: true },
    });
    expect(appBRecord?.status).toBe("TUITION_CANCELLED");

    // Privacy check AFTER SELECTED: Tutor A now sees guardianContact, Tutor B STILL does NOT!
    const tutorAAppsAfter = await getTutorApplicationsDto(tutorAId);
    const selectedDto = tutorAAppsAfter.find((a) => a.id === appAId);
    expect(selectedDto?.guardianContact?.contactPhone).toBe("01755443322");
    expect(selectedDto?.guardianContact?.exactAddress).toBe("House 99 Secret Lane, Uposhohor");

    const tutorBAppsAfter = await getTutorApplicationsDto(tutorBId);
    expect(JSON.stringify(tutorBAppsAfter)).not.toContain("01755443322");
    expect(JSON.stringify(tutorBAppsAfter)).not.toContain("House 99 Secret Lane");
  });

  it("allows TUTOR_WITHDRAWN while APPLIED and refunds 100% of held credits", async () => {
    const prisma = getPrisma();
    const app = await applyToTuitionPost({ tutorUserId: tutorBId, guardianRequestId: post2Id });
    const midWallet = await prisma.walletAccount.findUnique({ where: { userId: tutorBId } });
    expect(midWallet?.balance).toBe(80);
    expect(midWallet?.reserved).toBe(20);

    const withdrawn = await withdrawTutorApplicationTx({
      tutorUserId: tutorBId,
      applicationId: app.applicationId,
    });
    expect(withdrawn.releasedCredits).toBe(20);

    const afterWallet = await prisma.walletAccount.findUnique({ where: { userId: tutorBId } });
    expect(afterWallet?.balance).toBe(100);
    expect(afterWallet?.reserved).toBe(0);

    const row = await prisma.tuitionApplication.findUnique({
      where: { id: app.applicationId },
      select: { status: true },
    });
    expect(row?.status).toBe("TUTOR_WITHDRAWN");
  });

  it("enforces server-side credit package amounts, unique (channel, trxId), and single payment approval", async () => {
    const prisma = getPrisma();
    const trxId = `TRX${suffix.toUpperCase()}99`;

    const submission = await createPaymentSubmissionServer({
      tutorUserId: tutorBId,
      packageId: "pkg_100",
      channel: "BKASH",
      senderPhone: "01700000022",
      trxId: ` ${trxId.toLowerCase()} `,
    });
    expect(submission.amountBdt).toBe(100);
    expect(submission.creditsRequested).toBe(110);

    // Duplicate (channel, trxId) must fail with P2002
    await expect(
      createPaymentSubmissionServer({
        tutorUserId: tutorAId,
        packageId: "pkg_100",
        channel: "BKASH",
        senderPhone: "01700000011",
        trxId,
      }),
    ).rejects.toThrow();

    // Concurrent double-click approval credits once only (+110 -> 210)
    const approvals = await Promise.allSettled([
      reviewPaymentSubmissionByAdmin({
        reviewerId: adminUserId,
        submissionId: submission.id,
        actionType: "APPROVE",
      }),
      reviewPaymentSubmissionByAdmin({
        reviewerId: adminUserId,
        submissionId: submission.id,
        actionType: "APPROVE",
      }),
    ]);

    const approvedOnce = approvals.filter(
      (r) => r.status === "fulfilled" && r.value.changed === true,
    );
    expect(approvedOnce).toHaveLength(1);

    const walletB = await prisma.walletAccount.findUnique({ where: { userId: tutorBId } });
    expect(walletB?.balance).toBe(210);
  });

  it("protects /track lookup with phoneLast4 and auto-releases held credits on guardian cancellation", async () => {
    const prisma = getPrisma();
    const app = await applyToTuitionPost({ tutorUserId: tutorAId, guardianRequestId: post3Id });
    expect(app.creditsReserved).toBe(20);

    // Wrong last 4 digits must return null
    const wrongLookup = await lookupGuardianRequestForTracking({
      referenceCode: post3Ref,
      phoneLast4: "0000",
    });
    expect(wrongLookup).toBeNull();

    // Correct last 4 digits returns non-PII tracking DTO
    const validLookup = await lookupGuardianRequestForTracking({
      referenceCode: post3Ref,
      phoneLast4: "3322",
    });
    expect(validLookup).not.toBeNull();
    expect(validLookup?.referenceCode).toBe(post3Ref);
    expect(JSON.stringify(validLookup)).not.toContain("01755443322");
    expect(JSON.stringify(validLookup)).not.toContain("House 99 Secret Lane");

    // Guardian cancels -> post closes and Tutor A's 20 held credits are released back
    const cancelResult = await cancelGuardianRequestByTracking({
      referenceCode: post3Ref,
      phoneLast4: "3322",
    });
    expect(cancelResult.ok).toBe(true);
    expect(cancelResult.releasedApplications).toBe(1);

    const walletA = await prisma.walletAccount.findUnique({ where: { userId: tutorAId } });
    expect(walletA?.balance).toBe(80);
    expect(walletA?.reserved).toBe(0);
  });
});
