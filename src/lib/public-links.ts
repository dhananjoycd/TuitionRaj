function sanitizeHttpsUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export const publicSupportLinks = {
  telegramUrl: sanitizeHttpsUrl(process.env.NEXT_PUBLIC_TELEGRAM_URL),
  facebookUrl: sanitizeHttpsUrl(process.env.NEXT_PUBLIC_FACEBOOK_URL),
  whatsappUrl: sanitizeHttpsUrl(process.env.NEXT_PUBLIC_WHATSAPP_URL),
} as const;
