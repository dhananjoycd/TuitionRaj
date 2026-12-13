import { randomInt } from "node:crypto";
export { normalizeDigits, normalizeTuitionCode } from "@/lib/guardian-requests/code-format";

/**
 * Generates an easy, human-readable 6-digit tuition tracking code (e.g., TR-482915)
 * using crypto.randomInt (900,000 combinations, no ambiguous letters on phone calls).
 */
export function createRequestReference(): string {
  const numericCode = randomInt(100000, 1000000);
  return `TR-${numericCode}`;
}
