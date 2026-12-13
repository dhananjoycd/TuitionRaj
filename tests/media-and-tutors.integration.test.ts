import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPrisma } from "@/lib/prisma";
import { sanitizePrivateVerificationMedia, sanitizePublicProfilePhoto } from "@/lib/storage/image-sanitizer";
import { getVerifiedPublicTutorByUsername, getVerifiedPublicTutors } from "@/lib/tutors/public-tutors";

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

describe("Image sanitization, resizing, and EXIF stripping", () => {
  it("resizes public profile photo to 640x640 WebP and strips EXIF metadata", async () => {
    const rawJpegWithExif = await sharp({
      create: { width: 1000, height: 800, channels: 3, background: { r: 16, g: 120, b: 85 } },
    })
      .withExif({
        IFD0: { Make: "TestPhoneCamera", Software: "PrivateGPSApp" },
      })
      .jpeg()
      .toBuffer();

    const file = new File([new Uint8Array(rawJpegWithExif)], "avatar.jpg", { type: "image/jpeg" });
    const sanitized = await sanitizePublicProfilePhoto(file);

    expect(sanitized.mimeType).toBe("image/webp");
    expect(sanitized.extension).toBe(".webp");

    const metadata = await sharp(sanitized.buffer).metadata();
    expect(metadata.width).toBe(640);
    expect(metadata.height).toBe(640);
    expect(metadata.exif).toBeUndefined();
  });

  it("rejects spoofed image files whose magic bytes do not match MIME type", async () => {
    const fakeFile = new File([Buffer.from("not-a-real-jpeg-binary")], "evil.jpg", { type: "image/jpeg" });
    await expect(sanitizePublicProfilePhoto(fakeFile)).rejects.toThrow("INVALID_FILE_SIGNATURE");
    await expect(sanitizePrivateVerificationMedia(fakeFile)).rejects.toThrow("INVALID_FILE_SIGNATURE");
  });
});

const hasDb = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDb)("Verified Tutor Sub-Page, Trust Directory, and Privacy Boundary", () => {
  const suffix = randomUUID().slice(0, 8);
  const verifiedUsername = `verified-${suffix}`;
  const pendingUsername = `pending-${suffix}`;
  let verifiedUserId = "";
  let pendingUserId = "";

  beforeAll(async () => {
    const prisma = getPrisma();
    const vUser = await prisma.user.create({
      data: {
        email: `v-tutor-${suffix}@example.com`,
        passwordHash: "hash",
        role: "TUTOR",
        tutorProfile: {
          create: {
            username: verifiedUsername,
            fullName: "Verified Test Tutor",
            phone: "01711111111",
            institution: "RUET",
            department: "CSE",
            headline: "HSC Physics Specialist",
            experienceYears: 4,
            expectedSalaryMin: 5000,
            preferredAreas: ["Kazla"],
            preferredSubjects: ["পদার্থবিজ্ঞান"],
            preferredClasses: ["একাদশ–দ্বাদশ"],
            achievements: ["Physics Olympiad"],
            portfolioEnabled: true,
            verificationStatus: "APPROVED",
            verifiedAt: new Date(),
          },
        },
      },
      select: { id: true },
    });
    verifiedUserId = vUser.id;

    const pUser = await prisma.user.create({
      data: {
        email: `p-tutor-${suffix}@example.com`,
        passwordHash: "hash",
        role: "TUTOR",
        tutorProfile: {
          create: {
            username: pendingUsername,
            fullName: "Pending Test Tutor",
            phone: "01722222222",
            institution: "RU",
            portfolioEnabled: true,
            verificationStatus: "PENDING",
          },
        },
      },
      select: { id: true },
    });
    pendingUserId = pUser.id;
  });

  afterAll(async () => {
    const prisma = getPrisma();
    const ids = [verifiedUserId, pendingUserId].filter(Boolean);
    if (ids.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
    }
    await prisma.$disconnect();
  });

  it("exposes sub-page and directory ONLY for APPROVED tutors and hides private fields", async () => {
    const pendingPublic = await getVerifiedPublicTutorByUsername(pendingUsername);
    expect(pendingPublic).toBeNull();

    const verifiedPublic = await getVerifiedPublicTutorByUsername(verifiedUsername);
    expect(verifiedPublic).not.toBeNull();
    expect(verifiedPublic?.institution).toBe("RUET");
    expect(verifiedPublic?.experienceYears).toBe(4);

    const serialized = JSON.stringify(verifiedPublic);
    expect(serialized).not.toContain("01711111111");
    expect(serialized).not.toContain(`v-tutor-${suffix}@example.com`);
    expect(serialized).not.toContain("phone");

    const list = await getVerifiedPublicTutors({ usernames: [verifiedUsername, pendingUsername] });
    expect(list.map((t) => t.username)).toEqual([verifiedUsername]);
  });
});
