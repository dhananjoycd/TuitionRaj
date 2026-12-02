import "server-only";
import { consumeScopedRateLimit } from "@/lib/rate-limit";

const attemptLimit = 5;
const attemptWindowMs = 15 * 60 * 1000;

export async function consumeAdminLoginAttempt(email: string, address: string) {
  return consumeScopedRateLimit(
    "admin-login",
    `${email.toLowerCase()}:${address}`,
    attemptLimit,
    attemptWindowMs,
  );
}
