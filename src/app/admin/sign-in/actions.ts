"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export type AdminSignInState = { error?: string };

export async function adminSignIn(_previous: AdminSignInState, formData: FormData): Promise<AdminSignInState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      token: String(formData.get("token") ?? ""),
      redirectTo: "/admin/requests",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) return { error: "তথ্যগুলো সঠিক নয় বা প্রবেশের অনুমতি নেই।" };
    throw error;
  }
}

export async function signOutCurrentUserToAdminLogin() {
  await signOut({ redirectTo: "/admin/sign-in" });
}
