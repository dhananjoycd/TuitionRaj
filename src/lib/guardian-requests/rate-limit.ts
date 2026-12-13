import "server-only";
import { consumeScopedRateLimit } from "@/lib/rate-limit";

const requestLimit = Number(process.env.GUARDIAN_REQUEST_RATE_LIMIT ?? 5);
const requestWindowMilliseconds = Number(process.env.GUARDIAN_REQUEST_RATE_WINDOW_SECONDS ?? 3600) * 1000;

if (
  !Number.isSafeInteger(requestLimit) ||
  requestLimit < 1 ||
  !Number.isSafeInteger(requestWindowMilliseconds) ||
  requestWindowMilliseconds < 1000
) {
  throw new Error("Guardian request rate limit configuration is invalid.");
}

export async function consumeGuardianRequestLimit(clientAddress: string) {
  return consumeScopedRateLimit(
    "guardian-request",
    clientAddress,
    requestLimit,
    requestWindowMilliseconds,
  );
}
