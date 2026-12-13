import { z } from "zod";
import { getCreditPackageById } from "@/lib/wallet/packages";

const bdPhone = z
  .string()
  .trim()
  .min(1, "প্রেরকের মোবাইল নম্বর দিন।")
  .max(24)
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .transform((value) => (value.startsWith("+880") ? `0${value.slice(4)}` : value))
  .refine((value) => /^01[3-9]\d{8}$/.test(value), "সঠিক ১১ অঙ্কের বাংলাদেশি মোবাইল নম্বর দিন।");

export const paymentSubmissionSchema = z.object({
  packageId: z
    .string()
    .trim()
    .refine((value) => getCreditPackageById(value) !== null, "একটি বৈধ ক্রেডিট প্যাকেজ নির্বাচন করুন।"),
  channel: z.enum(["BKASH", "NAGAD"], { error: "পেমেন্ট মাধ্যম নির্বাচন করুন।" }),
  senderPhone: bdPhone,
  trxId: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, "").toUpperCase())
    .refine(
      (value) => /^[A-Z0-9]{6,32}$/.test(value),
      "সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন (৬–৩২ অক্ষর/সংখ্যা)।",
    ),
});

export const paymentIssueReportSchema = z.object({
  submissionId: z.string().regex(/^[a-zA-Z0-9_-]{10,40}$/, "পেমেন্ট আইডি সঠিক নয়।"),
  issueNote: z
    .string()
    .trim()
    .min(5, "সমস্যার বিবরণ কমপক্ষে ৫ অক্ষরে লিখুন।")
    .max(300, "সমস্যার বিবরণ ৩০০ অক্ষরের মধ্যে লিখুন।"),
});

export const tuitionApplicationSchema = z.object({
  guardianRequestId: z.string().regex(/^[a-zA-Z0-9_-]{10,40}$/, "টিউশন তথ্য সঠিক নয়।"),
  coverNote: z.string().trim().max(500, "নোট ৫০০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
});
