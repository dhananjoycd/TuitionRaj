"use server";

import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { hash } from "bcryptjs";
import { Prisma, UserRole } from "@/generated/prisma/client";
import { signIn, signOut } from "@/auth";
import { resolveClientIdentity } from "@/lib/client-ip";
import { getPrisma } from "@/lib/prisma";
import { consumeScopedRateLimit } from "@/lib/rate-limit";
import { tutorLoginSchema, tutorRegisterSchema } from "@/lib/tutor/schema";

export type TutorAuthActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function registerTutor(
  _previous: TutorAuthActionState,
  formData: FormData,
): Promise<TutorAuthActionState> {
  const parsed = tutorRegisterSchema.safeParse({
    fullName: formData.get("fullName"),
    username: formData.get("username"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    institution: formData.get("institution"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: "তথ্যগুলো সঠিকভাবে পূরণ করুন।",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const headerList = await headers();
  const address = resolveClientIdentity(headerList);
  const allowed = await consumeScopedRateLimit("tutor-register", address, 6, 60 * 60 * 1000);
  if (!allowed) {
    return { error: "অনেকবার রেজিস্ট্রেশনের চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  const prisma = getPrisma();
  const existingUsername = await prisma.tutorProfile.findUnique({
    where: { username: parsed.data.username },
    select: { id: true },
  });
  if (existingUsername) {
    return {
      error: "এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হয়েছে।",
      fieldErrors: { username: ["অন্য একটি ইউজারনেম বেছে নিন।"] },
    };
  }

  const existingEmail = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true },
  });
  if (existingEmail) {
    return {
      error: "এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট খোলা হয়েছে বা এটি ব্যবহার করা যাচ্ছে না। অনুগ্রহ করে লগইন করুন।",
    };
  }

  const passwordHash = await hash(parsed.data.password, 12);

  try {
    await prisma.$transaction(async (transaction) => {
      const user = await transaction.user.create({
        data: {
          email: parsed.data.email,
          passwordHash,
          role: UserRole.TUTOR,
        },
        select: { id: true },
      });

      await transaction.tutorProfile.create({
        data: {
          userId: user.id,
          username: parsed.data.username,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          institution: parsed.data.institution,
        },
      });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "ইমেইল অথবা ইউজারনেম ইতিমধ্যে ব্যবহৃত হয়েছে। অনুগ্রহ করে যাচাই করুন।" };
    }
    return { error: "অ্যাকাউন্ট তৈরি করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।" };
  }

  try {
    await signIn("tutor-credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/tutor",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "অ্যাকাউন্ট তৈরি হয়েছে। অনুগ্রহ করে লগইন পাতা থেকে সাইন ইন করুন।" };
    }
    throw error;
  }
}

export async function tutorSignIn(
  _previous: TutorAuthActionState,
  formData: FormData,
): Promise<TutorAuthActionState> {
  const parsed = tutorLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "সঠিক ইমেইল ও পাসওয়ার্ড দিন।" };
  }

  const requestedNext = String(formData.get("next") ?? "");
  const safeNext =
    requestedNext.startsWith("/tutor") || requestedNext.startsWith("/opportunities")
      ? requestedNext
      : "/tutor";

  try {
    await signIn("tutor-credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeNext,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "ইমেইল বা পাসওয়ার্ড সঠিক নয়।" };
    }
    throw error;
  }
}

export async function tutorSignOut() {
  await signOut({ redirectTo: "/" });
}
