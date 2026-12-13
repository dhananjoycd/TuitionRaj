export interface CreditPackage {
  id: "pkg_50" | "pkg_100" | "pkg_200" | "pkg_500";
  label: string;
  amountBdt: number;
  credits: number;
  badge?: string;
}

export const CREDIT_PACKAGES: readonly CreditPackage[] = [
  {
    id: "pkg_50",
    label: "বেসিক প্যাক",
    amountBdt: 50,
    credits: 50,
  },
  {
    id: "pkg_100",
    label: "জনপ্রিয় প্যাক",
    amountBdt: 100,
    credits: 110,
    badge: "+১০% বোনাস",
  },
  {
    id: "pkg_200",
    label: "প্রো প্যাক",
    amountBdt: 200,
    credits: 240,
    badge: "+২০% বোনাস",
  },
  {
    id: "pkg_500",
    label: "মেগা প্যাক",
    amountBdt: 500,
    credits: 650,
    badge: "+৩০% বোনাস",
  },
] as const;

export type CreditPackageId = CreditPackage["id"];

const packageMap = new Map<string, CreditPackage>(CREDIT_PACKAGES.map((pkg) => [pkg.id, pkg]));

export function getCreditPackageById(packageId: string | null | undefined): CreditPackage | null {
  if (!packageId) return null;
  return packageMap.get(packageId.trim()) ?? null;
}
