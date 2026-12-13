import { z } from "zod";
import { rajshahiAreas } from "@/lib/areas";

const phoneNumber = z
  .string()
  .trim()
  .min(1, "ফোন নম্বর দিন।")
  .max(24, "ফোন নম্বরটি সঠিকভাবে লিখুন।")
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .transform((value) => (value.startsWith("+880") ? `0${value.slice(4)}` : value))
  .refine((value) => /^01[3-9]\d{8}$/.test(value), "বাংলাদেশের সচল ১১ অঙ্কের মোবাইল নম্বর দিন।");

export const guardianRequestSchema = z.object({
  submissionKey: z.string().uuid("ফর্মটি নতুন করে খুলে আবার চেষ্টা করুন।"),
  guardianName: z.string().trim().max(100, "নাম ১০০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  contactPhone: phoneNumber,
  exactAddress: z.string().trim().max(240, "সুনির্দিষ্ট ঠিকানা ২৪০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  classLevel: z.string().trim().min(1, "শ্রেণি বা শিক্ষার স্তর বাছাই করুন।").max(80),
  curriculum: z.string().trim().max(80, "কারিকুলাম ৮০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  subjects: z.array(z.string().trim().min(1).max(80)).min(1, "অন্তত একটি বিষয় লিখুন।").max(8, "সর্বোচ্চ ৮টি বিষয় লিখুন।"),
  area: z.enum(rajshahiAreas, { error: "রাজশাহীর একটি এলাকা বাছাই করুন।" }),
  scheduleDays: z.array(z.string().trim().min(1).max(24)).min(1, "সপ্তাহের অন্তত একটি দিন বাছাই করুন।").max(7),
  scheduleDetails: z.string().trim().max(180, "সময়সূচি ১৮০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  budgetRange: z.string().trim().max(80, "বাজেট ৮০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  additionalNotes: z.string().trim().max(1000, "অতিরিক্ত তথ্য ১০০০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  requestedTutorUsername: z
    .string()
    .trim()
    .toLowerCase()
    .max(24)
    .optional()
    .default("")
    .transform((value) => (/^[a-z0-9-]{3,24}$/.test(value) ? value : "")),
});

export type GuardianRequestInput = z.infer<typeof guardianRequestSchema>;
