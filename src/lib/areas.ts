export const rajshahiAreas = [
  "Uposhohor",
  "Kazla",
  "Binodpur",
  "Padma Residential",
  "Bhadra",
  "Laxmipur",
  "Shaheb Bazar",
  "Talaimari",
  "Kadirganj",
  "অন্যান্য",
] as const;

export type RajshahiArea = (typeof rajshahiAreas)[number];

export const rajshahiPrimaryAreas = rajshahiAreas.filter(
  (area): area is Exclude<RajshahiArea, "অন্যান্য"> => area !== "অন্যান্য",
);

export const rajshahiAreaLabels: Record<RajshahiArea, string> = {
  Uposhohor: "উপশহর",
  Kazla: "কাজলা",
  Binodpur: "বিনোদপুর",
  "Padma Residential": "পদ্মা আবাসিক",
  Bhadra: "ভদ্রা",
  Laxmipur: "লক্ষ্মীপুর",
  "Shaheb Bazar": "সাহেববাজার",
  Talaimari: "তালাইমারী",
  Kadirganj: "কাদিরগঞ্জ",
  "অন্যান্য": "অন্যান্য",
};

export function isRajshahiArea(value: string): value is RajshahiArea {
  return (rajshahiAreas as readonly string[]).includes(value);
}

export function getAreaLabel(area: string): string {
  return isRajshahiArea(area) ? rajshahiAreaLabels[area] : area;
}
