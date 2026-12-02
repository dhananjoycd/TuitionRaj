import { rajshahiAreas, type RajshahiArea } from "@/lib/areas";

export const GUARDIAN_DRAFT_STORAGE_KEY = "tuitionraj.guardianDraft.v1";

export interface GuardianDraftPayload {
  rawText: string;
  suggestedArea?: RajshahiArea;
  suggestedClassLevel?: string;
  suggestedBudget?: string;
  suggestedSubjects?: string;
}

const areaKeywords: Array<{ area: RajshahiArea; patterns: string[] }> = [
  { area: "Uposhohor", patterns: ["উপশহর", "uposhohor"] },
  { area: "Kazla", patterns: ["কাজলা", "kazla"] },
  { area: "Binodpur", patterns: ["বিনোদপুর", "binodpur"] },
  { area: "Padma Residential", patterns: ["পদ্মা আবাসিক", "পদ্মা", "padma"] },
  { area: "Bhadra", patterns: ["ভদ্রা", "bhadra"] },
  { area: "Laxmipur", patterns: ["লক্ষ্মীপুর", "লক্ষীপুর", "laxmipur"] },
  { area: "Shaheb Bazar", patterns: ["সাহেববাজার", "সাহেব বাজার", "shaheb bazar"] },
  { area: "Talaimari", patterns: ["তালাইমারী", "তালাইমারি", "talaimari"] },
  { area: "Kadirganj", patterns: ["কাদিরগঞ্জ", "kadirganj"] },
];

const classKeywords: Array<{ label: string; patterns: string[] }> = [
  { label: "প্রাক-প্রাথমিক", patterns: ["নার্সারি", "প্লে", "কেজি", "প্রাক-প্রাথমিক"] },
  { label: "১ম–৫ম শ্রেণি", patterns: ["১ম", "২য়", "২য়", "৩য়", "৩য়", "৪র্থ", "৫ম", "class 1", "class 2", "class 3", "class 4", "class 5"] },
  { label: "৬ষ্ঠ–৮ম শ্রেণি", patterns: ["৬ষ্ঠ", "৭ম", "৮ম", "ক্লাস ৬", "ক্লাস ৭", "ক্লাস ৮", "class 6", "class 7", "class 8"] },
  { label: "৯ম–১০ম শ্রেণি", patterns: ["৯ম", "১০ম", "এসএসসি", "ssc", "ক্লাস ৯", "ক্লাস ১০", "class 9", "class 10"] },
  { label: "একাদশ–দ্বাদশ", patterns: ["একাদশ", "দ্বাদশ", "এইচএসসি", "hsc", "ইন্টার", "কলেজ", "class 11", "class 12"] },
  { label: "বিশ্ববিদ্যালয়", patterns: ["বিশ্ববিদ্যালয়", "বিশ্ববিদ্যালয়", "ভর্তি", "admission", "university"] },
];

const subjectKeywords = [
  "গণিত",
  "অংক",
  "ইংরেজি",
  "বাংলা",
  "পদার্থবিজ্ঞান",
  "রসায়ন",
  "রসায়ন",
  "জীববিজ্ঞান",
  "বিজ্ঞান",
  "উচ্চতর গণিত",
  "হিসাববিজ্ঞান",
  "আইসিটি",
  "সব বিষয়",
  "সব বিষয়",
];

/**
 * Extracts best-effort form hints from Bengali text locally so the guardian can
 * review and confirm all fields on the structured request form without any AI dependency.
 */
export function buildGuardianDraft(rawText: string): GuardianDraftPayload {
  const normalized = rawText.trim();
  const lower = normalized.toLowerCase();

  const matchedArea = areaKeywords.find(({ patterns }) =>
    patterns.some((pattern) => lower.includes(pattern.toLowerCase())),
  )?.area;

  const matchedClass = classKeywords.find(({ patterns }) =>
    patterns.some((pattern) => lower.includes(pattern.toLowerCase())),
  )?.label;

  const matchedSubjects = subjectKeywords.filter((subject) => normalized.includes(subject));

  const budgetMatch = normalized.match(/([০-৯0-9]{3,6})\s*(?:টাকা|৳|tk|bdt)/i);

  return {
    rawText: normalized,
    suggestedArea: matchedArea && (rajshahiAreas as readonly string[]).includes(matchedArea) ? matchedArea : undefined,
    suggestedClassLevel: matchedClass,
    suggestedSubjects: matchedSubjects.length > 0 ? matchedSubjects.join(", ") : undefined,
    suggestedBudget: budgetMatch ? `${budgetMatch[1]} টাকা` : undefined,
  };
}
