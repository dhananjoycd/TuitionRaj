import { randomInt } from "node:crypto";

const SAFE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Generates a short, human-readable tracking reference code (e.g., TR-8492KP)
 * using crypto.randomInt over an unambiguous 32-character alphabet (~1.07 billion codes).
 */
export function createRequestReference(): string {
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += SAFE_ALPHABET[randomInt(0, SAFE_ALPHABET.length)];
  }
  return `TR-${suffix}`;
}
