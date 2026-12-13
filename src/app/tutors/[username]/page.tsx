import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { generateMetadata as generateCanonicalMetadata } from "@/app/t/[username]/page";
import { TutorPortfolioView } from "@/components/tutor-portfolio-view";
import { getVerifiedPublicTutorByUsername } from "@/lib/tutors/public-tutors";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  return generateCanonicalMetadata(props);
}

export default async function LegacyTutorPortfolioPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getVerifiedPublicTutorByUsername(username);
  if (!profile) {
    notFound();
  }

  return <TutorPortfolioView profile={profile} />;
}
