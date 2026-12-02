import { z } from "zod";

const bdPhone = z
  .string()
  .trim()
  .min(1, "প্রেরকের মোবাইল নম্বর দিন।")
  .max(24)
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .transform((value) => (value.startsWith("+880") ? `0${value.slice(4)}` : value))
  .refine((value) => /^01[3-9]\d{8}$/.test(value), "সঠিক ১১ অঙ্কের বাংলাদেশি মোবাইল নম্বর দিন।");

export const paymentSubmissionSchema = z.object({
  channel: z.enum(["BKASH", "NAGAD"], { error: "পেমেন্ট মাধ্যম নির্বাচন করুন।" }),
  amountBdt: z.coerce
    .number()
    .int("টাকার পরিমাণ পূর্ণ সংখ্যায় দিন।")
    .min(10, "সর্বনিম্ন ১০ টাকা।")
    .max(100000, "সর্বোচ্চ ১,০০,০০০ টাকা।"),
  creditsRequested: z.coerce
    .number()
    .int("ক্রেডিট সংখ্যা পূর্ণ সংখ্যায় দিন।")
    .min(1, "সর্বনিম্ন ১ ক্রেডিট।")
    .max(10000, "সর্বোচ্চ ১০,০০০ ক্রেডিট।"),
  senderPhone: bdPhone,
  trxId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{6,32}$/, "সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন (৬–৩২ অক্ষর/সংখ্যা)।"),
});

export const tuitionApplicationSchema = z.object({
  guardianRequestId: z.string().regex(/^[a-zA-Z0-9_-]{10,40}$/, "টিউশন তথ্য সঠিক নয়।"),
  coverNote: z.string().trim().max(500, "নোট ৫০০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
});
