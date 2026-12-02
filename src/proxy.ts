import { NextRequest, NextResponse } from "next/server";
import { reservedTutorUsernames } from "@/lib/tutor/schema";

const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "tuitionraj.com").toLowerCase().replace(/^www\./, "");

export function extractTutorSubdomain(hostHeader: string | null): string | null {
  if (!hostHeader) return null;
  const host = hostHeader.split(":")[0]?.trim().toLowerCase() ?? "";
  if (!host || host === "localhost" || host === "127.0.0.1") return null;

  let candidate: string | null = null;
  if (host.endsWith(`.${rootDomain}`)) {
    candidate = host.slice(0, -(rootDomain.length + 1));
  } else if (host.endsWith(".localhost")) {
    candidate = host.slice(0, -".localhost".length);
  }

  if (!candidate || candidate.includes(".")) return null;
  if (!/^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])?$/.test(candidate)) return null;
  if (reservedTutorUsernames.has(candidate)) return null;

  return candidate;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/tutor") ||
    pathname.startsWith("/tutors")
  ) {
    return NextResponse.next();
  }

  const subdomain = extractTutorSubdomain(request.headers.get("host"));
  if (!subdomain) {
    return NextResponse.next();
  }

  if (pathname === "/") {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/tutors/${subdomain}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
