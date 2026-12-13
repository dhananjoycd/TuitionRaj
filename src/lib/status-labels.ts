import type {
  ApplicationStatus,
  GuardianRequestStatus,
  PaymentSubmissionStatus,
  TelegramDeliveryStatus,
  TutorVerificationStatus,
  WalletTransactionType,
} from "@/generated/prisma/client";

export interface LocalizedStatusInfo {
  label: string;
  tone: string;
  description: string;
  nextStep?: string;
}

export function getTutorApplicationStatusInfo(
  status: ApplicationStatus,
  creditsReserved: number,
  contactUnlocked: boolean,
): LocalizedStatusInfo {
  const creditsText = creditsReserved > 0 ? `${creditsReserved} ক্রেডিট` : "ক্রেডিট";

  switch (status) {
    case "APPLIED":
      return {
        label: "আবেদন গৃহীত হয়েছে",
        tone: "bg-sky-50 text-sky-900 border-sky-200",
        description:
          creditsReserved > 0
            ? `আবেদন গৃহীত হয়েছে — ${creditsText} সংরক্ষিত আছে।`
            : "আপনার আবেদন অ্যাডমিনের পর্যালোচনার জন্য জমা হয়েছে।",
        nextStep: "পর্যালোচনা শুরু হওয়ার আগে পর্যন্ত চাইলে আবেদন প্রত্যাহার করতে পারবেন।",
      };
    case "UNDER_REVIEW":
    case "SHORTLISTED":
      return {
        label: "প্রাথমিক বাছাইয়ে (পর্যালোচনাধীন)",
        tone: "bg-amber-50 text-amber-900 border-amber-200",
        description:
          creditsReserved > 0
            ? `আপনাকে প্রাথমিকভাবে বাছাই করা হয়েছে — ${creditsText} সংরক্ষিত আছে।`
            : "অভিভাবক ও অ্যাডমিনের পর্যালোচনার জন্য আপনার আবেদন বাছাই করা হয়েছে।",
        nextStep: contactUnlocked
          ? "অভিভাবকের যোগাযোগ তথ্য নিচে আনলক করা হয়েছে। কথা বলে ডেমো ক্লাসের সময় ঠিক করুন।"
          : "এই পর্যায়ে আবেদন প্রত্যাহার করা যাবে না। চূড়ান্ত ফলাফলের জন্য অপেক্ষা করুন।",
      };
    case "SELECTED":
      return {
        label: "নির্বাচিত হয়েছেন",
        tone: "bg-emerald-50 text-emerald-900 border-emerald-200",
        description:
          creditsReserved > 0
            ? `অভিনন্দন! এই টিউশনের জন্য আপনাকে নির্বাচিত করা হয়েছে — ${creditsText} চূড়ান্তভাবে সমন্বয় হয়েছে।`
            : "অভিনন্দন! এই টিউশনের জন্য আপনাকে নির্বাচিত করা হয়েছে।",
        nextStep: "নিচের আনলক করা ফোন নম্বর ও ঠিকানা দেখে অভিভাবকের সাথে যোগাযোগ করুন।",
      };
    case "REJECTED":
      return {
        label: "আবেদন গৃহীত হয়নি",
        tone: "bg-rose-50 text-rose-900 border-rose-200",
        description:
          creditsReserved > 0
            ? `এই টিউশনে অন্য সিদ্ধান্ত নেওয়া হয়েছে — ${creditsText} আপনার মূল ব্যালেন্সে ফেরত দেওয়া হয়েছে।`
            : "এই টিউশনে আবেদনটি অনুমোদিত হয়নি।",
        nextStep: "লাইভ টিউশন বোর্ডে অন্য উপযুক্ত টিউশনে আবেদন করুন।",
      };
    case "TUITION_CANCELLED":
    case "CANCELLED":
      return {
        label: "টিউশনটি বন্ধ বা অন্য টিউটর নির্বাচিত",
        tone: "bg-slate-100 text-slate-800 border-slate-300",
        description:
          creditsReserved > 0
            ? `টিউশনটি পূর্ণ বা বাতিল হয়েছে — ${creditsText} আপনার মূল ব্যালেন্সে ফেরত দেওয়া হয়েছে।`
            : "টিউশনটি পূর্ণ বা বন্ধ হয়েছে।",
        nextStep: "নতুন প্রকাশিত টিউশনগুলো দেখতে টিউশন বোর্ডে যান।",
      };
    case "TUTOR_WITHDRAWN":
    case "WITHDRAWN":
      return {
        label: "আপনি আবেদন প্রত্যাহার করেছেন",
        tone: "bg-slate-100 text-slate-700 border-slate-200",
        description:
          creditsReserved > 0
            ? `আবেদন প্রত্যাহার করা হয়েছে — ${creditsText} সম্পূর্ণ মূল ব্যালেন্সে ফেরত এসেছে।`
            : "আপনি নিজে এই আবেদনটি প্রত্যাহার করেছেন।",
      };
  }
}

export const adminApplicationStatusLabels: Record<ApplicationStatus, string> = {
  APPLIED: "নতুন আবেদন (সংরক্ষিত)",
  UNDER_REVIEW: "পর্যালোচনাধীন / শর্টলিস্টেড",
  SHORTLISTED: "শর্টলিস্টেড",
  SELECTED: "নির্বাচিত (ক্যাপচার্ড)",
  REJECTED: "বাতিল (ক্রেডিট ফেরত)",
  TUTOR_WITHDRAWN: "টিউটর প্রত্যাহার (ফেরত)",
  WITHDRAWN: "প্রত্যাহারকৃত",
  TUITION_CANCELLED: "টিউশন বাতিল/পূর্ণ (ফেরত)",
  CANCELLED: "বাতিল",
};

export const paymentStatusLabels: Record<
  PaymentSubmissionStatus,
  { label: string; tone: string; hint: string }
> = {
  PENDING_REVIEW: {
    label: "যাচাইয়ের অপেক্ষায়",
    tone: "bg-amber-50 text-amber-900 border-amber-200",
    hint: "অ্যাডমিন টিম আপনার TrxID মিলিয়ে দেখছেন। সাধারণত অল্প সময়ের মধ্যেই ক্রেডিট যুক্ত হয়।",
  },
  NEEDS_INFORMATION: {
    label: "অতিরিক্ত তথ্য প্রয়োজন",
    tone: "bg-sky-50 text-sky-900 border-sky-200",
    hint: "অ্যাডমিনের মন্তব্য দেখে নিচের 'সমস্যা জানান' বাটন থেকে সঠিক তথ্য পাঠান।",
  },
  APPROVED: {
    label: "অনুমোদিত ও ক্রেডিট যুক্ত",
    tone: "bg-emerald-50 text-emerald-900 border-emerald-200",
    hint: "আপনার ওয়ালেট ব্যালেন্সে ক্রেডিট যুক্ত হয়েছে।",
  },
  REJECTED: {
    label: "বাতিল হয়েছে",
    tone: "bg-rose-50 text-rose-900 border-rose-200",
    hint: "অ্যাডমিনের মন্তব্য দেখুন। প্রয়োজনে সমস্যা জানিয়ে সহায়তার অনুরোধ করতে পারেন।",
  },
};

export const walletLedgerTypeLabels: Record<WalletTransactionType, string> = {
  TOP_UP: "ওয়ালেট টপ-আপ",
  APPLICATION_RESERVE: "আবেদনে ক্রেডিট সংরক্ষণ",
  APPLICATION_CAPTURE: "নির্বাচিত আবেদনে চূড়ান্ত ব্যয়",
  APPLICATION_RELEASE: "সংরক্ষিত ক্রেডিট ফেরত",
  REFUND: "রিফান্ড",
  ADMIN_ADJUSTMENT: "অ্যাডমিন সমন্বয়",
  REVERSAL: "লেনদেন বাতিল",
};

export const guardianRequestStatusLabels: Record<
  GuardianRequestStatus,
  { label: string; description: string; tone: string }
> = {
  PENDING_REVIEW: {
    label: "যাচাইয়ের অপেক্ষায়",
    description: "আমাদের প্রতিনিধি আপনার অনুরোধটি পর্যালোচনা করছেন এবং ফোনে কথা বলে তথ্য নিশ্চিত করবেন।",
    tone: "bg-amber-50 text-amber-900 border-amber-200",
  },
  CLARIFICATION_REQUESTED: {
    label: "অতিরিক্ত তথ্য প্রয়োজন",
    description: "অনুরোধটি প্রকাশের আগে কিছু বাড়তি তথ্য প্রয়োজন। নিচে নোট দেখে আপডেট পাঠাতে পারেন।",
    tone: "bg-sky-50 text-sky-900 border-sky-200",
  },
  PUBLISHED: {
    label: "প্রকাশিত (টিউটর খুঁজছে)",
    description: "আপনার টিউশনটি লাইভ বোর্ডে প্রকাশিত হয়েছে এবং ভেরিফাইড টিউটররা আবেদন করছেন।",
    tone: "bg-emerald-50 text-emerald-900 border-emerald-200",
  },
  REJECTED: {
    label: "বাতিল হয়েছে",
    description: "অনুরোধটি বর্তমানে অনুমোদিত হয়নি। প্রয়োজনে সাপোর্টে যোগাযোগ করুন।",
    tone: "bg-rose-50 text-rose-900 border-rose-200",
  },
  CLOSED: {
    label: "সম্পন্ন / বন্ধ",
    description: "এই টিউশন অনুরোধটি বন্ধ করা হয়েছে।",
    tone: "bg-slate-100 text-slate-800 border-slate-300",
  },
};

export const verificationStatusLabels: Record<TutorVerificationStatus, string> = {
  NOT_SUBMITTED: "জমা হয়নি",
  PENDING: "অপেক্ষমাণ",
  NEEDS_RESUBMISSION: "পুনরায় জমা প্রয়োজন",
  APPROVED: "অনুমোদিত",
  REJECTED: "বাতিল",
  SUSPENDED: "স্থগিত",
};

export const telegramDeliveryLabels: Record<TelegramDeliveryStatus, { label: string; tone: string }> = {
  PENDING: { label: "টেলিগ্রাম অপেক্ষমাণ", tone: "bg-amber-50 text-amber-900" },
  SENT: { label: "টেলিগ্রামে পাঠানো হয়েছে", tone: "bg-emerald-50 text-emerald-900" },
  FAILED: { label: "টেলিগ্রাম ব্যর্থ", tone: "bg-rose-50 text-rose-900" },
};
