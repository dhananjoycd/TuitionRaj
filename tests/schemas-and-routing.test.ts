import { describe, expect, it } from "vitest";
import { buildGuardianDraft } from "@/lib/guardian-requests/draft";
import { guardianRequestSchema } from "@/lib/guardian-requests/schema";
import { tutorRegisterSchema, tutorUsernameSchema } from "@/lib/tutor/schema";
import { paymentSubmissionSchema } from "@/lib/wallet/schema";
import { extractTutorSubdomain } from "@/proxy";

describe("Guardian request validation & draft parsing", () => {
  it("normalizes +880 mobile numbers and validates valid guardian requests", () => {
    const parsed = guardianRequestSchema.safeParse({
      submissionKey: "11111111-1111-4111-8111-111111111111",
      guardianName: "মোঃ করিম",
      contactPhone: "+8801712345678",
      classLevel: "৬ষ্ঠ–৮ম শ্রেণি",
      subjects: ["গণিত", "ইংরেজি"],
      area: "Uposhohor",
      scheduleDays: ["শনিবার", "সোমবার"],
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.contactPhone).toBe("01712345678");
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
    const draft = buildGuardianDraft("উপশহরে ক্লাস ৮-এর গণিত ও ইংরেজি পড়ানোর জন্য টিউটর দরকার, ৫০০০ টাকা");
    expect(draft.suggestedArea).toBe("Uposhohor");
    expect(draft.suggestedClassLevel).toBe("৬ষ্ঠ–৮ম শ্রেণি");
    expect(draft.suggestedSubjects).toContain("গণিত");
    expect(draft.suggestedBudget).toBe("৫০০০ টাকা");
  });
});

describe("Tutor registration, username, and subdomain resolution", () => {
  it("rejects reserved usernames and invalid characters", () => {
    expect(tutorUsernameSchema.safeParse("admin").success).toBe(false);
    expect(tutorUsernameSchema.safeParse("www").success).toBe(false);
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

  it("extracts only non-reserved tutor subdomains", () => {
    expect(extractTutorSubdomain("rahim-ruet.tuitionraj.com")).toBe("rahim-ruet");
    expect(extractTutorSubdomain("rahim.localhost:3000")).toBe("rahim");
    expect(extractTutorSubdomain("www.tuitionraj.com")).toBeNull();
    expect(extractTutorSubdomain("admin.tuitionraj.com")).toBeNull();
    expect(extractTutorSubdomain("tuitionraj.com")).toBeNull();
    expect(extractTutorSubdomain("localhost:3000")).toBeNull();
  });
});

describe("Manual payment submission schema", () => {
  it("rejects floating-point amounts and malformed TrxIDs", () => {
    expect(
      paymentSubmissionSchema.safeParse({
        channel: "BKASH",
        amountBdt: 100.5,
        creditsRequested: 10,
        senderPhone: "01712345678",
        trxId: "AB12CD34",
      }).success,
    ).toBe(false);

    expect(
      paymentSubmissionSchema.safeParse({
        channel: "NAGAD",
        amountBdt: 500,
        creditsRequested: 50,
        senderPhone: "01712345678",
        trxId: "bad!",
      }).success,
    ).toBe(false);
  });

  it("accepts and normalizes valid bKash/Nagad submissions", () => {
    const res = paymentSubmissionSchema.safeParse({
      channel: "BKASH",
      amountBdt: "500",
      creditsRequested: "50",
      senderPhone: "+8801712345678",
      trxId: "ab12cd34ef",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.senderPhone).toBe("01712345678");
      expect(res.data.trxId).toBe("AB12CD34EF");
    }
  });
});
