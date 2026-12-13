import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TutorPortfolioView } from "@/components/tutor-portfolio-view";
import { reservedTutorUsernames } from "@/lib/tutor/schema";
import { getVerifiedPublicTutorByUsername } from "@/lib/tutors/public-tutors";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const clean = username.trim().toLowerCase();
  if (reservedTutorUsernames.has(clean)) {
    return { title: "পাতা পাওয়া যায়নি" };
  }

  const profile = await getVerifiedPublicTutorByUsername(clean);
  if (!profile) {
    return { title: "টিউটর পাওয়া যায়নি" };
  }

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://tuitionraj.com").replace(/\/+$/, "");
  const canonicalUrl = `${siteUrl}/${profile.username}`;
  const ogImageUrl = `${siteUrl}/${profile.username}/opengraph-image`;
  const title = `${profile.fullName} (${profile.username}) — ভেরিফাইড টিউটর (${profile.institution})`;
  const description =
    profile.headline ||
    `${profile.institution}-এর ভেরিফাইড হোম টিউটর ${profile.fullName}। এলাকা: ${profile.preferredAreaLabels.join(", ") || "রাজশাহী"}।`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      type: "profile",
      url: canonicalUrl,
      siteName: "TuitionRaj.com",
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: profile.fullName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function RootUsernamePortfolioPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const clean = username.trim().toLowerCase();
  if (reservedTutorUsernames.has(clean)) {
    notFound();
  }

  const profile = await getVerifiedPublicTutorByUsername(clean);
  if (!profile) {
    notFound();
  }

  return <TutorPortfolioView profile={profile} />;
}
