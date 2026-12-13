import { describe, expect, it } from "vitest";
import { buildGuardianDraft } from "@/lib/guardian-requests/draft";
import { normalizeDigits, normalizeTuitionCode } from "@/lib/guardian-requests/code-format";
import { createRequestReference } from "@/lib/guardian-requests/reference";
import { guardianRequestSchema } from "@/lib/guardian-requests/schema";
import { tutorRegisterSchema, tutorUsernameSchema } from "@/lib/tutor/schema";
import { CREDIT_PACKAGES, getCreditPackageById } from "@/lib/wallet/packages";
import { paymentSubmissionSchema } from "@/lib/wallet/schema";
import { extractTutorSubdomain, resolveAtHandleRewritePath } from "@/proxy";

describe("Guardian request validation, reference codes & draft parsing", () => {
  it("normalizes +880 mobile numbers and validates valid guardian requests", () => {
    const parsed = guardianRequestSchema.safeParse({
      submissionKey: "11111111-1111-4111-8111-111111111111",
      guardianName: "মোঃ করিম",
      contactPhone: "+8801712345678",
      exactAddress: "বাসা ১২, রোড ৪",
      classLevel: "৬ষ্ঠ–৮ম শ্রেণি",
      subjects: ["গণিত", "ইংরেজি"],
      area: "Uposhohor",
      scheduleDays: ["শনিবার", "সোমবার"],
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.contactPhone).toBe("01712345678");
      expect(parsed.data.exactAddress).toBe("বাসা ১২, রোড ৪");
    }
  });

  it("rejects invalid phone numbers and unsupported areas", () => {
    const parsed = guardianRequestSchema.safeParse({
      submissionKey: "11111111-1111-4111-8111-111111111111",
      contactPhone: "01100000000",
      classLevel: "৬ষ্ঠ–৮ম শ্রেণি",
      subjects: ["গণিত"],
      area: "UnknownCity",
      scheduleDays: ["শনিবার"],
    });

    expect(parsed.success).toBe(false);
  });

  it("extracts Rajshahi area, class level, subjects, and budget from Bengali text", () => {
    const draft = buildGuardianDraft("উপশহরে ক্লাস ৮-এর গণিত ও ইংরেজি পড়ানোর জন্য টিউটর দরকার, ৫০০০ টাকা");
    expect(draft.suggestedArea).toBe("Uposhohor");
    expect(draft.suggestedClassLevel).toBe("৬ষ্ঠ–৮ম শ্রেণি");
    expect(draft.suggestedSubjects).toContain("গণিত");
    expect(draft.suggestedBudget).toBe("৫০০০ টাকা");
  });

  it("generates human-readable 6-digit tracking reference codes and normalizes user inputs", () => {
    const code = createRequestReference();
    expect(code).toMatch(/^TR-\d{6}$/);

    expect(normalizeDigits("৪৮২৯১৫")).toBe("482915");
    expect(normalizeTuitionCode("482915")).toBe("TR-482915");
    expect(normalizeTuitionCode("tr 482915")).toBe("TR-482915");
    expect(normalizeTuitionCode("tr482915")).toBe("TR-482915");
    expect(normalizeTuitionCode("৪৮২৯১৫")).toBe("TR-482915");
    expect(normalizeTuitionCode("TR-8492kp")).toBe("TR-8492KP");
  });
});

describe("Tutor registration, username, /@username rewrite, and subdomain resolution", () => {
  it("rejects reserved usernames and invalid characters", () => {
    expect(tutorUsernameSchema.safeParse("admin").success).toBe(false);
    expect(tutorUsernameSchema.safeParse("www").success).toBe(false);
    expect(tutorUsernameSchema.safeParse("track").success).toBe(false);
    expect(tutorUsernameSchema.safeParse("t").success).toBe(false);
    expect(tutorUsernameSchema.safeParse("Rahim_123").success).toBe(false);
    expect(tutorUsernameSchema.safeParse("rahim-ruet").success).toBe(true);
  });

  it("validates tutor registration fields", () => {
    const res = tutorRegisterSchema.safeParse({
      fullName: "আব্দুর রহিম",
      username: "rahim-ruet",
      email: "RAHIM@example.com",
      phone: "01812345678",
      institution: "RUET",
      password: "strongpassword123",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.email).toBe("rahim@example.com");
    }
  });

  it("rewrites /@username cleanly to /t/username and blocks reserved names", () => {
    expect(resolveAtHandleRewritePath("/@rahim-ruet")).toBe("/t/rahim-ruet");
    expect(resolveAtHandleRewritePath("/@Rahim-RUET")).toBe("/t/rahim-ruet");
    expect(resolveAtHandleRewritePath("/@admin")).toBeNull();
    expect(resolveAtHandleRewritePath("/@track")).toBeNull();
    expect(resolveAtHandleRewritePath("/@tutors")).toBeNull();
    expect(resolveAtHandleRewritePath("/@rahim/extra")).toBeNull();
    expect(resolveAtHandleRewritePath("/rahim-ruet")).toBeNull();
  });

  it("extracts only non-reserved tutor subdomains", () => {
    expect(extractTutorSubdomain("rahim-ruet.tuitionraj.com")).toBe("rahim-ruet");
    expect(extractTutorSubdomain("rahim.localhost:3000")).toBe("rahim");
    expect(extractTutorSubdomain("www.tuitionraj.com")).toBeNull();
    expect(extractTutorSubdomain("admin.tuitionraj.com")).toBeNull();
    expect(extractTutorSubdomain("tuitionraj.com")).toBeNull();
    expect(extractTutorSubdomain("localhost:3000")).toBeNull();
  });
});

describe("Server-side Credit Packages & Manual payment submission schema", () => {
  it("defines fixed server-side credit packages and rejects unknown package IDs", () => {
    expect(CREDIT_PACKAGES.length).toBeGreaterThanOrEqual(3);
    expect(getCreditPackageById("pkg_50")).toMatchObject({ amountBdt: 50, credits: 50 });
    expect(getCreditPackageById("pkg_100")).toMatchObject({ amountBdt: 100, credits: 110 });
    expect(getCreditPackageById("pkg_200")).toMatchObject({ amountBdt: 200, credits: 240 });
    expect(getCreditPackageById("pkg_custom")).toBeNull();

    expect(
      paymentSubmissionSchema.safeParse({
        packageId: "pkg_fake",
        channel: "BKASH",
        senderPhone: "01712345678",
        trxId: "AB12CD34",
      }).success,
    ).toBe(false);

    expect(
      paymentSubmissionSchema.safeParse({
        packageId: "pkg_100",
        channel: "NAGAD",
        senderPhone: "01712345678",
        trxId: "bad!",
      }).success,
    ).toBe(false);
  });

  it("accepts and normalizes valid bKash/Nagad package submissions", () => {
    const res = paymentSubmissionSchema.safeParse({
      packageId: "pkg_200",
      channel: "BKASH",
      senderPhone: "+8801712345678",
      trxId: " ab12 cd34ef ",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.senderPhone).toBe("01712345678");
      expect(res.data.trxId).toBe("AB12CD34EF");
      expect(res.data.packageId).toBe("pkg_200");
    }
  });
});
