"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { resolveClientIdentity } from "@/lib/client-ip";
import { normalizeDigits, normalizeTuitionCode } from "@/lib/guardian-requests/code-format";
import {
  cancelGuardianRequestByTracking,
  lookupGuardianRequestForTracking,
  submitGuardianEditRequest,
  type TrackedGuardianRequestDto,
} from "@/lib/guardian-requests/tracking";
import { consumeScopedRateLimit } from "@/lib/rate-limit";

export type TrackActionState = {
  status: "idle" | "found" | "error" | "updated" | "cancelled";
  message?: string;
  request?: TrackedGuardianRequestDto;
  referenceCode?: string;
  phoneLast4?: string;
};

const lookupSchema = z.object({
  referenceCode: z
    .string()
    .transform((val) => normalizeTuitionCode(val))
    .pipe(
      z
        .string()
        .regex(/^TR-[A-Z0-9-]{4,24}$/, "সঠিক টিউশন কোড দিন (যেমন: TR-482915 বা 482915)।"),
    ),
  phoneLast4: z
    .string()
    .transform((val) => normalizeDigits(val).trim())
    .pipe(z.string().regex(/^\d{4}$/, "আপনার মোবাইল নম্বরের শেষ ৪টি সংখ্যা দিন।")),
});

export async function lookupTrackedRequest(
  _previous: TrackActionState,
  formData: FormData,
): Promise<TrackActionState> {
  const headerList = await headers();
  const clientIdentity = resolveClientIdentity(headerList);
  const allowed = await consumeScopedRateLimit("guardian-track", clientIdentity, 20, 15 * 60 * 1000);
  if (!allowed) {
    return { status: "error", message: "অনেকবার খোঁজার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const parsed = lookupSchema.safeParse({
    referenceCode: formData.get("referenceCode"),
    phoneLast4: formData.get("phoneLast4"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "কোড এবং ফোনের শেষ ৪ সংখ্যা সঠিকভাবে দিন।",
    };
  }

  const tracked = await lookupGuardianRequestForTracking(parsed.data);
  if (!tracked) {
    return {
      status: "error",
      message: "এই কোড ও নম্বরের সাথে মিলছে এমন কোনো অনুরোধ পাওয়া যায়নি।",
    };
  }

  return {
    status: "found",
    request: tracked,
    referenceCode: parsed.data.referenceCode,
    phoneLast4: parsed.data.phoneLast4,
  };
}

export async function requestTrackedEdit(
  previous: TrackActionState,
  formData: FormData,
): Promise<TrackActionState> {
  const headerList = await headers();
  const clientIdentity = resolveClientIdentity(headerList);
  const allowed = await consumeScopedRateLimit("guardian-track-edit", clientIdentity, 10, 15 * 60 * 1000);
  if (!allowed) {
    return { ...previous, status: "error", message: "অনেকবার অনুরোধ পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const parsed = lookupSchema
    .extend({
      editNote: z
        .string()
        .trim()
        .min(5, "পরিবর্তনের বিবরণ কমপক্ষে ৫ অক্ষরে লিখুন।")
        .max(500, "বিবরণ ৫০০ অক্ষরের মধ্যে লিখুন।"),
    })
    .safeParse({
      referenceCode: formData.get("referenceCode"),
      phoneLast4: formData.get("phoneLast4"),
      editNote: formData.get("editNote"),
    });

  if (!parsed.success) {
    return {
      ...previous,
      status: "error",
      message: parsed.error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।",
    };
  }

  const result = await submitGuardianEditRequest(parsed.data);
  if (!result.ok) {
    return {
      ...previous,
      status: "error",
      message:
        result.reason === "CLOSED"
          ? "বন্ধ বা বাতিল অনুরোধে আর পরিবর্তন পাঠানো যাবে না।"
          : "সংশোধন অনুরোধ জমা দেওয়া যায়নি।",
    };
  }

  const refreshed = await lookupGuardianRequestForTracking(parsed.data);
  revalidatePath("/admin/requests");

  return {
    status: "updated",
    message: "আপনার সংশোধনের অনুরোধ অ্যাডমিন টিমের কাছে পৌঁছে গেছে।",
    request: refreshed ?? previous.request,
    referenceCode: parsed.data.referenceCode,
    phoneLast4: parsed.data.phoneLast4,
  };
}

export async function cancelTrackedRequest(
  previous: TrackActionState,
  formData: FormData,
): Promise<TrackActionState> {
  const headerList = await headers();
  const clientIdentity = resolveClientIdentity(headerList);
  const allowed = await consumeScopedRateLimit("guardian-track-cancel", clientIdentity, 10, 15 * 60 * 1000);
  if (!allowed) {
    return { ...previous, status: "error", message: "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const parsed = lookupSchema.safeParse({
    referenceCode: formData.get("referenceCode"),
    phoneLast4: formData.get("phoneLast4"),
  });
  if (!parsed.success) {
    return { ...previous, status: "error", message: "তথ্যগুলো সঠিক নয়।" };
  }

  const result = await cancelGuardianRequestByTracking(parsed.data);
  if (!result.ok) {
    return {
      ...previous,
      status: "error",
      message: "অনুরোধটি ইতিমধ্যে বন্ধ হয়েছে অথবা বাতিল করা যাচ্ছে না।",
    };
  }

  const refreshed = await lookupGuardianRequestForTracking(parsed.data);
  revalidatePath("/admin/requests");
  revalidatePath("/opportunities");
  revalidatePath("/tutor/applications");
  revalidatePath("/tutor/wallet");
  revalidatePath("/");

  return {
    status: "cancelled",
    message: "আপনার টিউশন অনুরোধটি নিরাপদে বাতিল ও বন্ধ করা হয়েছে।",
    request: refreshed ?? previous.request,
    referenceCode: parsed.data.referenceCode,
    phoneLast4: parsed.data.phoneLast4,
  };
}
