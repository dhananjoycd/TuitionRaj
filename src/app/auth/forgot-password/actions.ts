"use server";

import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { hash } from "bcryptjs";
import { z } from "zod";
import { UserRole } from "@/generated/prisma/client";
import { resolveClientIdentity } from "@/lib/client-ip";
import { sendPasswordResetEmail } from "@/lib/notifications/email";
import { getPrisma } from "@/lib/prisma";
import { consumeScopedRateLimit } from "@/lib/rate-limit";

export type RecoveryActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  devResetPath?: string;
};

const forgotSchema = z.object({
  email: z.email("সঠিক ইমেইল দিন।").max(254).transform((v) => v.toLowerCase()),
});

const resetSchema = z
  .object({
    token: z.string().regex(/^[a-f0-9]{64}$/, "রিসেট টোকেনটি সঠিক নয় বা মেয়াদ শেষ হয়েছে।"),
    password: z
      .string()
      .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।")
      .max(128, "পাসওয়ার্ড সর্বোচ্চ ১২৮ অক্ষরের হতে পারবে।"),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "দুটি পাসওয়ার্ড মেলেনি।",
    path: ["confirmPassword"],
  });

function hashResetToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export async function requestTutorPasswordReset(
  _previous: RecoveryActionState,
  formData: FormData,
): Promise<RecoveryActionState> {
  const headerList = await headers();
  const identity = resolveClientIdentity(headerList);
  const allowed = await consumeScopedRateLimit("tutor-forgot-pw", identity, 6, 15 * 60 * 1000);
  if (!allowed) {
    return { status: "error", message: "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) {
    return { status: "error", message: "সঠিক ইমেইল ঠিকানা দিন।" };
  }

  const prisma = getPrisma();
  const user = await prisma.user.findFirst({
    where: { email: parsed.data.email, role: UserRole.TUTOR },
    select: { id: true, email: true },
  });

  let devResetPath: string | undefined;

  if (user) {
    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      await tx.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt },
      });
    });

    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
    const resetPath = `/auth/reset-password?token=${rawToken}`;
    const delivery = await sendPasswordResetEmail({
      toEmail: user.email,
      resetUrl: `${baseUrl}${resetPath}`,
    });

    if (!delivery.delivered && process.env.NODE_ENV === "development") {
      devResetPath = resetPath;
    }
  }

  return {
    status: "success",
    message:
      "যদি এই ইমেইলে কোনো টিউটর অ্যাকাউন্ট থাকে, তবে পাসওয়ার্ড রিসেট করার নির্দেশনা পাঠানো হয়েছে।",
    devResetPath,
  };
}

export async function completeTutorPasswordReset(
  _previous: RecoveryActionState,
  formData: FormData,
): Promise<RecoveryActionState> {
  const headerList = await headers();
  const identity = resolveClientIdentity(headerList);
  const allowed = await consumeScopedRateLimit("tutor-reset-pw", identity, 8, 15 * 60 * 1000);
  if (!allowed) {
    return { status: "error", message: "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।",
    };
  }

  const tokenHash = hashResetToken(parsed.data.token);
  const passwordHash = await hash(parsed.data.password, 12);
  const prisma = getPrisma();

  const updated = await prisma.$transaction(async (tx) => {
    const record = await tx.passwordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true, usedAt: true, user: { select: { role: true } } },
    });
    if (!record || record.usedAt || record.expiresAt <= new Date() || record.user.role !== UserRole.TUTOR) {
      return false;
    }

    const markUsed = await tx.passwordResetToken.updateMany({
      where: { id: record.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (markUsed.count !== 1) return false;

    await tx.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    });
    return true;
  });

  if (!updated) {
    return {
      status: "error",
      message: "রিসেট লিংকটি অবৈধ বা মেয়াদ উত্তীর্ণ। অনুগ্রহ করে নতুন করে অনুরোধ করুন।",
    };
  }

  return {
    status: "success",
    message: "পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে লগইন করতে পারেন।",
  };
}
