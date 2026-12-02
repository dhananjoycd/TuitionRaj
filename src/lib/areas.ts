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

export const rajshahiAreaLabels: Record<(typeof rajshahiAreas)[number], string> = {
  Uposhohor: "উপশহর",
  Kazla: "কাজলা",
  Binodpur: "বিনোদপুর",
  "Padma Residential": "পদ্মা আবাসিক এলাকা",
  Bhadra: "ভদ্রা",
  Laxmipur: "লক্ষ্মীপুর",
  "Shaheb Bazar": "সাহেব বাজার",
  Talaimari: "তালাইমারি",
  Kadirganj: "কাদিরগঞ্জ",
  "অন্যান্য": "অন্যান্য",
};
