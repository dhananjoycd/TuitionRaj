import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { hash } from "bcryptjs";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import { z } from "zod";
import { UserRole } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { encryptMfaSecret, makeTotp, verifyTotp, decryptMfaSecret } from "@/lib/mfa";
import { getServerEnvironment } from "@/lib/env";

export const runtime = "nodejs";

const startSchema = z.object({
  stage: z.literal("start"),
  setupToken: z.string().min(12).max(200),
  email: z.email().max(254),
  password: z.string().min(12).max(128),
});

const verifySchema = z.object({
  stage: z.literal("verify"),
  setupToken: z.string().min(12).max(200),
  challengeToken: z.string().min(32).max(100),
  code: z.string().regex(/^\d{6}$/),
});

function sameSecret(provided: string, expected: string) {
  const providedBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  return providedBytes.length === expectedBytes.length && timingSafeEqual(providedBytes, expectedBytes);
}

function noStoreJson(data: Record<string, unknown>, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store, private", "Pragma": "no-cache" },
  });
}

async function consumeSetupAttempt(address: string) {
  const prisma = getPrisma();
  const { AUTH_SECRET } = getServerEnvironment();
  const subjectHash = createHmac("sha256", AUTH_SECRET).update(`admin-setup:${address}`).digest("hex");
  const windowStart = new Date(Math.floor(Date.now() / (60 * 60 * 1000)) * 60 * 60 * 1000);
  const result = await prisma.requestRateLimit.upsert({
    where: { subjectHash_windowStart: { subjectHash, windowStart } },
    create: { subjectHash, windowStart, count: 1 },
    update: { count: { increment: 1 } },
    select: { count: true },
  });
  return result.count <= 5;
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 4096) return noStoreJson({ message: "অনুরোধটি গ্রহণ করা যায়নি।" }, 413);

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return noStoreJson({ message: "অনুরোধটি সঠিক নয়।" }, 400);
  }

  const parsedStart = startSchema.safeParse(input);
  const parsedVerify = verifySchema.safeParse(input);
  const setupToken = parsedStart.success ? parsedStart.data.setupToken : parsedVerify.success ? parsedVerify.data.setupToken : "";
  const expectedToken = process.env.ADMIN_SETUP_TOKEN;
  if (!expectedToken || !sameSecret(setupToken, expectedToken)) {
    return noStoreJson({ message: "সেটআপ সম্পন্ন করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।" }, 403);
  }

  const prisma = getPrisma();
  const existingAdmin = await prisma.user.findFirst({ where: { role: UserRole.ADMIN }, select: { id: true } });
  if (existingAdmin) return noStoreJson({ message: "প্রাথমিক অ্যাডমিন সেটআপ ইতিমধ্যে সম্পন্ন হয়েছে।" }, 409);

  if (parsedStart.success) {
    const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (!(await consumeSetupAttempt(address))) {
      return noStoreJson({ message: "এখন অনেকবার চেষ্টা করা হয়েছে। পরে আবার চেষ্টা করুন।" }, 429);
    }

    const secret = new OTPAuth.Secret({ size: 20 });
    const email = parsedStart.data.email.toLowerCase();
    const challengeToken = randomBytes(32).toString("base64url");
    const passwordHash = await hash(parsedStart.data.password, 12);
    const encryptedSecret = encryptMfaSecret(secret.base32);
    const totp = makeTotp(email, secret.base32);

    await prisma.adminSetupChallenge.create({
      data: {
        tokenHash: createHash("sha256").update(challengeToken).digest("hex"),
        email,
        passwordHash,
        mfaSecretEncrypted: encryptedSecret,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    return noStoreJson({
      challengeToken,
      secret: secret.base32,
      qrDataUrl: await QRCode.toDataURL(totp.toString(), { width: 220, margin: 1 }),
    });
  }

  if (!parsedVerify.success) return noStoreJson({ message: "সেটআপ সম্পন্ন করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।" }, 400);

  const tokenHash = createHash("sha256").update(parsedVerify.data.challengeToken).digest("hex");
  const challenge = await prisma.adminSetupChallenge.findFirst({
    where: { tokenHash, usedAt: null, expiresAt: { gt: new Date() } },
  });
  if (!challenge) return noStoreJson({ message: "সেটআপের সময় শেষ হয়েছে। আবার শুরু করুন।" }, 410);

  let secret: string;
  try {
    secret = decryptMfaSecret(challenge.mfaSecretEncrypted);
  } catch {
    return noStoreJson({ message: "সেটআপ সম্পন্ন করা যায়নি।" }, 500);
  }
  const counter = verifyTotp(challenge.email, secret, parsedVerify.data.code);
  if (counter === null) return noStoreJson({ message: "কোডটি সঠিক নয়। অ্যাপের বর্তমান কোডটি দিন।" }, 400);

  try {
    await prisma.$transaction(async (transaction) => {
      const adminCount = await transaction.user.count({ where: { role: UserRole.ADMIN } });
      if (adminCount > 0) throw new Error("ADMIN_ALREADY_EXISTS");

      const user = await transaction.user.create({
        data: {
          email: challenge.email,
          passwordHash: challenge.passwordHash,
          role: UserRole.ADMIN,
          mfaSecretEncrypted: challenge.mfaSecretEncrypted,
          mfaEnabled: true,
          lastMfaCounter: counter,
          permissions: {
            create: [
              { permission: "REQUEST_REVIEW" },
              { permission: "VERIFICATION_REVIEW" },
              { permission: "FINANCE_REVIEW" },
              { permission: "APPLICATION_REVIEW" },
            ],
          },
        },
        select: { id: true },
      });

      await transaction.adminAuditLog.create({
        data: {
          actorId: user.id,
          action: "ADMIN_BOOTSTRAPPED",
          resourceType: "USER",
          resourceId: user.id,
        },
      });
      await transaction.adminSetupChallenge.delete({ where: { id: challenge.id } });
    }, { isolationLevel: "Serializable" });
  } catch {
    return noStoreJson({ message: "সেটআপ সম্পন্ন হয়নি। হয়তো অন্য অ্যাডমিন সেটআপ ইতিমধ্যে সম্পন্ন হয়েছে।" }, 409);
  }

  return noStoreJson({ success: true });
}
