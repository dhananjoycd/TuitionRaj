import "server-only";
import type { Prisma, WalletTransactionType } from "@/generated/prisma/client";

export function getApplicationCreditCost(): number {
  const raw = Number.parseInt(process.env.APPLICATION_CREDIT_COST ?? "0", 10);
  return Number.isSafeInteger(raw) && raw >= 0 ? raw : 0;
}

export function getMaxSelectedTutorsPerTuition(): number {
  const raw = Number.parseInt(process.env.MAX_SELECTED_TUTORS_PER_TUITION ?? "1", 10);
  return Number.isSafeInteger(raw) && raw >= 1 ? raw : 1;
}

export function getPaymentMerchantConfig() {
  return {
    bkashNumber: process.env.BKASH_MERCHANT_NUMBER?.trim() || null,
    nagadNumber: process.env.NAGAD_MERCHANT_NUMBER?.trim() || null,
  };
}

interface LockedWalletRow {
  id: string;
  balance: number;
  reserved: number;
}

async function lockOrCreateWallet(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<LockedWalletRow> {
  await tx.walletAccount.upsert({
    where: { userId },
    create: { userId, balance: 0, reserved: 0 },
    update: {},
    select: { id: true },
  });

  const rows = await tx.$queryRaw<LockedWalletRow[]>`
    SELECT id, balance, reserved
    FROM "WalletAccount"
    WHERE "userId" = ${userId}
    FOR UPDATE
  `;
  const wallet = rows[0];
  if (!wallet) {
    throw new Error("WALLET_NOT_FOUND");
  }
  return wallet;
}

export async function creditWalletIdempotent(
  tx: Prisma.TransactionClient,
  input: {
    userId: string;
    amount: number;
    idempotencyKey: string;
    type: Extract<WalletTransactionType, "TOP_UP" | "REFUND" | "ADMIN_ADJUSTMENT">;
    referenceType: string;
    referenceId: string;
    reason: string;
    actorId?: string;
  },
): Promise<{ balanceAfter: number; reservedAfter: number; deduplicated: boolean }> {
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) {
    throw new Error("INVALID_CREDIT_AMOUNT");
  }

  const existing = await tx.walletLedgerEntry.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: { balanceAfter: true, reservedAfter: true },
  });
  if (existing) {
    return {
      balanceAfter: existing.balanceAfter,
      reservedAfter: existing.reservedAfter,
      deduplicated: true,
    };
  }

  const wallet = await lockOrCreateWallet(tx, input.userId);
  const balanceAfter = wallet.balance + input.amount;
  const reservedAfter = wallet.reserved;

  await tx.walletAccount.update({
    where: { id: wallet.id },
    data: { balance: balanceAfter },
  });

  await tx.walletLedgerEntry.create({
    data: {
      walletAccountId: wallet.id,
      idempotencyKey: input.idempotencyKey,
      type: input.type,
      amount: input.amount,
      reservedDelta: 0,
      balanceAfter,
      reservedAfter,
      referenceType: input.referenceType,
      referenceId: input.referenceId,
      reason: input.reason,
      actorId: input.actorId ?? null,
    },
  });

  return { balanceAfter, reservedAfter, deduplicated: false };
}

export async function reserveCreditsForApplication(
  tx: Prisma.TransactionClient,
  input: {
    userId: string;
    credits: number;
    idempotencyKey: string;
    applicationId: string;
  },
): Promise<{ balanceAfter: number; reservedAfter: number; deduplicated: boolean }> {
  if (!Number.isSafeInteger(input.credits) || input.credits < 0) {
    throw new Error("INVALID_CREDIT_AMOUNT");
  }
  if (input.credits === 0) {
    const wallet = await lockOrCreateWallet(tx, input.userId);
    return { balanceAfter: wallet.balance, reservedAfter: wallet.reserved, deduplicated: false };
  }

  const existing = await tx.walletLedgerEntry.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: { balanceAfter: true, reservedAfter: true },
  });
  if (existing) {
    return {
      balanceAfter: existing.balanceAfter,
      reservedAfter: existing.reservedAfter,
      deduplicated: true,
    };
  }

  const wallet = await lockOrCreateWallet(tx, input.userId);
  if (wallet.balance < input.credits) {
    throw new Error("INSUFFICIENT_CREDITS");
  }

  const balanceAfter = wallet.balance - input.credits;
  const reservedAfter = wallet.reserved + input.credits;

  await tx.walletAccount.update({
    where: { id: wallet.id },
    data: { balance: balanceAfter, reserved: reservedAfter },
  });

  await tx.walletLedgerEntry.create({
    data: {
      walletAccountId: wallet.id,
      idempotencyKey: input.idempotencyKey,
      type: "APPLICATION_RESERVE",
      amount: -input.credits,
      reservedDelta: input.credits,
      balanceAfter,
      reservedAfter,
      referenceType: "TUITION_APPLICATION",
      referenceId: input.applicationId,
      reason: "টিউশন আবেদনের জন্য ক্রেডিট সংরক্ষণ",
      actorId: input.userId,
    },
  });

  return { balanceAfter, reservedAfter, deduplicated: false };
}

export async function releaseReservedCredits(
  tx: Prisma.TransactionClient,
  input: {
    userId: string;
    credits: number;
    idempotencyKey: string;
    applicationId: string;
    reason: string;
    actorId: string;
  },
): Promise<{ balanceAfter: number; reservedAfter: number; deduplicated: boolean }> {
  if (!Number.isSafeInteger(input.credits) || input.credits < 0) {
    throw new Error("INVALID_CREDIT_AMOUNT");
  }
  if (input.credits === 0) {
    const wallet = await lockOrCreateWallet(tx, input.userId);
    return { balanceAfter: wallet.balance, reservedAfter: wallet.reserved, deduplicated: false };
  }

  const existing = await tx.walletLedgerEntry.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: { balanceAfter: true, reservedAfter: true },
  });
  if (existing) {
    return {
      balanceAfter: existing.balanceAfter,
      reservedAfter: existing.reservedAfter,
      deduplicated: true,
    };
  }

  const wallet = await lockOrCreateWallet(tx, input.userId);
  if (wallet.reserved < input.credits) {
    throw new Error("INSUFFICIENT_RESERVED_CREDITS");
  }

  const balanceAfter = wallet.balance + input.credits;
  const reservedAfter = wallet.reserved - input.credits;

  await tx.walletAccount.update({
    where: { id: wallet.id },
    data: { balance: balanceAfter, reserved: reservedAfter },
  });

  await tx.walletLedgerEntry.create({
    data: {
      walletAccountId: wallet.id,
      idempotencyKey: input.idempotencyKey,
      type: "APPLICATION_RELEASE",
      amount: input.credits,
      reservedDelta: -input.credits,
      balanceAfter,
      reservedAfter,
      referenceType: "TUITION_APPLICATION",
      referenceId: input.applicationId,
      reason: input.reason,
      actorId: input.actorId,
    },
  });

  return { balanceAfter, reservedAfter, deduplicated: false };
}

export async function captureReservedCredits(
  tx: Prisma.TransactionClient,
  input: {
    userId: string;
    credits: number;
    idempotencyKey: string;
    applicationId: string;
    actorId: string;
  },
): Promise<{ balanceAfter: number; reservedAfter: number; deduplicated: boolean }> {
  if (!Number.isSafeInteger(input.credits) || input.credits < 0) {
    throw new Error("INVALID_CREDIT_AMOUNT");
  }
  if (input.credits === 0) {
    const wallet = await lockOrCreateWallet(tx, input.userId);
    return { balanceAfter: wallet.balance, reservedAfter: wallet.reserved, deduplicated: false };
  }

  const existing = await tx.walletLedgerEntry.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: { balanceAfter: true, reservedAfter: true },
  });
  if (existing) {
    return {
      balanceAfter: existing.balanceAfter,
      reservedAfter: existing.reservedAfter,
      deduplicated: true,
    };
  }

  const wallet = await lockOrCreateWallet(tx, input.userId);
  if (wallet.reserved < input.credits) {
    throw new Error("INSUFFICIENT_RESERVED_CREDITS");
  }

  const balanceAfter = wallet.balance;
  const reservedAfter = wallet.reserved - input.credits;

  await tx.walletAccount.update({
    where: { id: wallet.id },
    data: { reserved: reservedAfter },
  });

  await tx.walletLedgerEntry.create({
    data: {
      walletAccountId: wallet.id,
      idempotencyKey: input.idempotencyKey,
      type: "APPLICATION_CAPTURE",
      amount: 0,
      reservedDelta: -input.credits,
      balanceAfter,
      reservedAfter,
      referenceType: "TUITION_APPLICATION",
      referenceId: input.applicationId,
      reason: "নির্বাচিত টিউশন আবেদনের ক্রেডিট চূড়ান্ত সমন্বয়",
      actorId: input.actorId,
    },
  });

  return { balanceAfter, reservedAfter, deduplicated: false };
}
