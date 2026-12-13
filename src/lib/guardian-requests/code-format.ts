const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

/**
 * Converts Bengali numerals (০-৯) to ASCII digits (0-9).
 */
export function normalizeDigits(input: string): string {
  return input.replace(/[০-৯]/g, (digit) => {
    const idx = BENGALI_DIGITS.indexOf(digit);
    return idx >= 0 ? String(idx) : digit;
  });
}

/**
 * Normalizes user-entered tuition/tracking codes so inputs like
 * "482915", "tr 482915", "৪৮২৯১৫", or "TR-8492KP" all resolve to "TR-...".
 */
export function normalizeTuitionCode(raw: string): string {
  const cleaned = normalizeDigits(raw)
    .trim()
    .toUpperCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  if (!cleaned) return "";
  if (cleaned.startsWith("TR-")) return cleaned;
  if (/^TR[A-Z0-9-]+$/.test(cleaned) && cleaned.length > 2) {
    return `TR-${cleaned.slice(2).replace(/^-+/, "")}`;
  }
  return `TR-${cleaned}`;
}
