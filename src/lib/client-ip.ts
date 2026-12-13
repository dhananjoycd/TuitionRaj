import "server-only";

const IP_TOKEN_PATTERN = /^[a-fA-F0-9:.]{3,45}$/;

function pickValidIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!IP_TOKEN_PATTERN.test(trimmed)) return null;
  return trimmed.toLowerCase();
}

/**
 * Safely extracts a rate-limit client identifier from request headers.
 * Prevents naive X-Forwarded-For spoofing when TRUST_PROXY_HEADERS is unset,
 * prefers Cloudflare's cf-connecting-ip when configured, and falls back to
 * a non-PII user-agent + accept-language bucket so missing headers never
 * collapse every user onto a single shared "unknown" key.
 */
export function resolveClientIdentity(headerSource: {
  get(name: string): string | null;
}): string {
  const trustProxy = process.env.TRUST_PROXY_HEADERS?.trim().toLowerCase();

  if (trustProxy === "cloudflare") {
    const cfIp = pickValidIp(headerSource.get("cf-connecting-ip"));
    if (cfIp) return `ip:${cfIp}`;
  }

  if (trustProxy === "true" || trustProxy === "vercel" || trustProxy === "cloudflare") {
    const realIp = pickValidIp(headerSource.get("x-real-ip"));
    if (realIp) return `ip:${realIp}`;

    const forwarded = headerSource.get("x-forwarded-for");
    if (forwarded) {
      const hops = forwarded.split(",").map((part) => pickValidIp(part)).filter(Boolean);
      const selected = trustProxy === "vercel" ? hops[0] : hops[hops.length - 1];
      if (selected) return `ip:${selected}`;
    }
  } else {
    const directRealIp = pickValidIp(headerSource.get("x-real-ip"));
    if (directRealIp) return `ip:${directRealIp}`;
  }

  const ua = (headerSource.get("user-agent") ?? "no-ua").slice(0, 120);
  const lang = (headerSource.get("accept-language") ?? "no-lang").slice(0, 40);
  return `fp:${ua}|${lang}`;
}
