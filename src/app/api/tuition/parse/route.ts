import { NextResponse } from "next/server";
import { z } from "zod";
import { parseTuitionDraftWithFallback } from "@/lib/ai/gemini-tuition-parser";
import { resolveClientIdentity } from "@/lib/client-ip";
import { consumeScopedRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const parseRequestSchema = z.object({
  text: z.string().trim().min(3, "অনুগ্রহ করে টিউশনের বিবরণ লিখুন।").max(600),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "অনুরোধটি সঠিক নয়।" }, { status: 400 });
  }

  const parsed = parseRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { message: "অনুগ্রহ করে কমপক্ষে ৩ অক্ষরের বিবরণ দিন।" },
      { status: 400 },
    );
  }

  const address = resolveClientIdentity(request.headers);
  const allowed = await consumeScopedRateLimit("tuition-parse", address, 20, 15 * 60 * 1000);
  if (!allowed) {
    return NextResponse.json(
      { message: "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
      { status: 429 },
    );
  }

  const result = await parseTuitionDraftWithFallback(parsed.data.text);
  return NextResponse.json(result, {
    status: 200,
    headers: { "Cache-Control": "no-store, private" },
  });
}
