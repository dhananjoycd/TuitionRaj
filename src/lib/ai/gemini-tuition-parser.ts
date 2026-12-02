import "server-only";
import { z } from "zod";
import { rajshahiAreas } from "@/lib/areas";
import { buildGuardianDraft, type GuardianDraftPayload } from "@/lib/guardian-requests/draft";

const geminiResponseSchema = z.object({
  suggestedArea: z.enum(rajshahiAreas).optional().nullable(),
  suggestedClassLevel: z
    .enum([
      "প্রাক-প্রাথমিক",
      "১ম–৫ম শ্রেণি",
      "৬ষ্ঠ–৮ম শ্রেণি",
      "৯ম–১০ম শ্রেণি",
      "একাদশ–দ্বাদশ",
      "বিশ্ববিদ্যালয়",
      "অন্যান্য",
    ])
    .optional()
    .nullable(),
  suggestedSubjects: z.string().trim().max(160).optional().nullable(),
  suggestedBudget: z.string().trim().max(60).optional().nullable(),
});

/**
 * Optionally uses server-side Gemini API to structure a guardian's Bengali text
 * into draft form fields. Always falls back to deterministic local keyword parsing,
 * and never publishes or skips guardian review.
 */
export async function parseTuitionDraftWithFallback(rawText: string): Promise<{
  draft: GuardianDraftPayload;
  source: "gemini" | "fallback";
}> {
  const localDraft = buildGuardianDraft(rawText);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { draft: localDraft, source: "fallback" };
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const prompt = [
      "Extract structured tuition request draft fields from this Bengali/Banglish text for Rajshahi, Bangladesh.",
      "Return ONLY JSON matching keys: suggestedArea, suggestedClassLevel, suggestedSubjects, suggestedBudget.",
      `Allowed suggestedArea values: ${rajshahiAreas.join(", ")}`,
      "Allowed suggestedClassLevel values: প্রাক-প্রাথমিক, ১ম–৫ম শ্রেণি, ৬ষ্ঠ–৮ম শ্রেণি, ৯ম–১০ম শ্রেণি, একাদশ–দ্বাদশ, বিশ্ববিদ্যালয়, অন্যান্য",
      "If unknown, set null. Never invent phone numbers or personal data.",
      `Input text: ${rawText.slice(0, 600)}`,
    ].join("\n");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.1,
          },
        }),
      },
    );

    if (!response.ok) {
      return { draft: localDraft, source: "fallback" };
    }

    const payload = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const jsonText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!jsonText) {
      return { draft: localDraft, source: "fallback" };
    }

    const validated = geminiResponseSchema.safeParse(JSON.parse(jsonText));
    if (!validated.success) {
      return { draft: localDraft, source: "fallback" };
    }

    return {
      source: "gemini",
      draft: {
        rawText: localDraft.rawText,
        suggestedArea: validated.data.suggestedArea ?? localDraft.suggestedArea,
        suggestedClassLevel: validated.data.suggestedClassLevel ?? localDraft.suggestedClassLevel,
        suggestedSubjects: validated.data.suggestedSubjects ?? localDraft.suggestedSubjects,
        suggestedBudget: validated.data.suggestedBudget ?? localDraft.suggestedBudget,
      },
    };
  } catch {
    return { draft: localDraft, source: "fallback" };
  } finally {
    clearTimeout(timer);
  }
}
