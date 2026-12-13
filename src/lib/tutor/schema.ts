import { z } from "zod";
import { rajshahiAreas } from "@/lib/areas";

export const reservedTutorUsernames = new Set([
  "about",
  "admin",
  "api",
  "app",
  "auth",
  "blog",
  "cdn",
  "contact",
  "dashboard",
  "docs",
  "health",
  "help",
  "login",
  "mail",
  "opportunities",
  "portfolio",
  "privacy",
  "register",
  "root",
  "signup",
  "sitemap",
  "static",
  "support",
  "system",
  "t",
  "terms",
  "track",
  "tuition",
  "tuitionraj",
  "tuitions",
  "tutor",
  "tutors",
  "wallet",
  "www",
]);

const bangladeshPhone = z
  .string()
  .trim()
  .min(1, "মোবাইল নম্বর দিন।")
  .max(24, "মোবাইল নম্বরটি সঠিকভাবে লিখুন।")
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .transform((value) => (value.startsWith("+880") ? `0${value.slice(4)}` : value))
  .refine((value) => /^01[3-9]\d{8}$/.test(value), "বাংলাদেশের সচল ১১ অঙ্কের মোবাইল নম্বর দিন।");

export const tutorUsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "ইউজারনেম কমপক্ষে ৩ অক্ষরের হতে হবে।")
  .max(24, "ইউজারনেম সর্বোচ্চ ২৪ অক্ষরের হতে পারবে।")
  .regex(/^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])?$/, "ইউজারনেমে শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা ও হাইফেন (-) ব্যবহার করুন।")
  .refine((value) => !reservedTutorUsernames.has(value), "এই ইউজারনেমটি সংরক্ষিত, অনুগ্রহ করে অন্য একটি বেছে নিন।");

export const tutorRegisterSchema = z.object({
  fullName: z.string().trim().min(2, "পূর্ণ নাম লিখুন।").max(80, "নাম ৮০ অক্ষরের মধ্যে লিখুন।"),
  username: tutorUsernameSchema,
  email: z.email("সঠিক ইমেইল ঠিকানা দিন।").max(254).transform((v) => v.toLowerCase()),
  phone: bangladeshPhone,
  institution: z.string().trim().min(2, "প্রতিষ্ঠানের নাম লিখুন (যেমন: RU, RUET, RMC)।").max(120),
  password: z
    .string()
    .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।")
    .max(128, "পাসওয়ার্ড সর্বোচ্চ ১২৮ অক্ষরের হতে পারবে।"),
});

export const tutorProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "পূর্ণ নাম লিখুন।").max(80),
  institution: z.string().trim().min(2, "প্রতিষ্ঠানের নাম লিখুন।").max(120),
  department: z.string().trim().max(100).optional().default(""),
  academicYear: z.string().trim().max(60).optional().default(""),
  headline: z.string().trim().max(120, "শিরোনাম ১২০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  experienceYears: z.coerce.number().int().min(0).max(40).default(0),
  expectedSalaryMin: z
    .union([z.literal(""), z.coerce.number().int().min(500).max(100000)])
    .optional()
    .transform((v) => (typeof v === "number" ? v : null)),
  teachingMode: z.enum(["", "হোম টিউশন", "অনলাইন", "উভয়ই"]).optional().default(""),
  sscBackground: z.string().trim().max(140).optional().default(""),
  hscBackground: z.string().trim().max(140).optional().default(""),
  achievements: z.array(z.string().trim().min(1).max(100)).max(8),
  bio: z.string().trim().max(600, "পরিচিতি ৬০০ অক্ষরের মধ্যে লিখুন।").optional().default(""),
  preferredAreas: z.array(z.enum(rajshahiAreas)).max(10),
  preferredSubjects: z.array(z.string().trim().min(1).max(60)).max(12),
  preferredClasses: z.array(z.string().trim().min(1).max(60)).max(8),
  portfolioEnabled: z.boolean(),
});

export const tutorLoginSchema = z.object({
  email: z.email("সঠিক ইমেইল দিন।").max(254).transform((v) => v.toLowerCase()),
  password: z.string().min(1, "পাসওয়ার্ড দিন।").max(128),
});
