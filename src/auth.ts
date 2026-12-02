import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { z } from "zod";
import { UserRole } from "@/generated/prisma/client";
import { consumeAdminLoginAttempt } from "@/lib/admin-auth";
import { decryptMfaSecret, verifyTotp } from "@/lib/mfa";
import { getPrisma } from "@/lib/prisma";
import { consumeScopedRateLimit } from "@/lib/rate-limit";

const adminCredentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
  token: z.string().regex(/^\d{6}$/),
});

const tutorCredentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

const allowedAdminPermissions = new Set([
  "REQUEST_REVIEW",
  "VERIFICATION_REVIEW",
  "FINANCE_REVIEW",
  "APPLICATION_REVIEW",
]);

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: process.env.NODE_ENV !== "production" || process.env.AUTH_TRUST_HOST === "true",
  pages: { signIn: "/auth/sign-in" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [
    Credentials({
      id: "credentials",
      name: "Admin credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        token: { label: "Authenticator code", type: "text" },
      },
      async authorize(rawCredentials, request) {
        const credentials = adminCredentialsSchema.safeParse(rawCredentials);
        if (!credentials.success) return null;

        const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        const prisma = getPrisma();
        const allowed = await consumeAdminLoginAttempt(credentials.data.email, address);
        if (!allowed) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.data.email.toLowerCase() },
          include: { permissions: { select: { permission: true } } },
        });
        if (!user || user.role !== UserRole.ADMIN || !user.mfaEnabled || !user.mfaSecretEncrypted) return null;
        if (!(await compare(credentials.data.password, user.passwordHash))) return null;

        let secret: string;
        try {
          secret = decryptMfaSecret(user.mfaSecretEncrypted);
        } catch {
          return null;
        }
        const counter = verifyTotp(user.email, secret, credentials.data.token);
        if (counter === null) return null;

        const accepted = await prisma.user.updateMany({
          where: {
            id: user.id,
            OR: [{ lastMfaCounter: null }, { lastMfaCounter: { lt: counter } }],
          },
          data: { lastMfaCounter: counter },
        });
        if (accepted.count !== 1) return null;

        const hasValidPermission = user.permissions.some((grant) => allowedAdminPermissions.has(grant.permission));
        if (!hasValidPermission) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.email,
          role: user.role,
          permissions: user.permissions.map((grant) => grant.permission),
        };
      },
    }),
    Credentials({
      id: "tutor-credentials",
      name: "Tutor credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials, request) {
        const credentials = tutorCredentialsSchema.safeParse(rawCredentials);
        if (!credentials.success) return null;

        const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
        const allowed = await consumeScopedRateLimit(
          "tutor-login",
          `${credentials.data.email.toLowerCase()}:${address}`,
          10,
          15 * 60 * 1000,
        );
        if (!allowed) return null;

        const prisma = getPrisma();
        const user = await prisma.user.findUnique({
          where: { email: credentials.data.email.toLowerCase() },
          select: {
            id: true,
            email: true,
            passwordHash: true,
            role: true,
            tutorProfile: { select: { fullName: true } },
          },
        });
        if (!user || user.role !== UserRole.TUTOR) return null;
        if (!(await compare(credentials.data.password, user.passwordHash))) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.tutorProfile?.fullName ?? user.email,
          role: user.role,
          permissions: [],
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.permissions = user.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        if (token.role === UserRole.ADMIN || token.role === UserRole.TUTOR) {
          session.user.role = token.role;
        }
        if (Array.isArray(token.permissions) && token.permissions.every((permission) => typeof permission === "string")) {
          session.user.permissions = token.permissions;
        } else {
          session.user.permissions = [];
        }
      }
      return session;
    },
  },
});
