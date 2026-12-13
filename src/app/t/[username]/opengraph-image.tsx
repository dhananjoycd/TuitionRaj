import { ImageResponse } from "next/og";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function CanonicalTutorPortfolioOgImage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const cleanUsername = username.trim().toLowerCase();

  const prisma = getPrisma();
  const profile = /^[a-z0-9-]{3,24}$/.test(cleanUsername)
    ? await prisma.tutorProfile.findFirst({
        where: {
          username: cleanUsername,
          portfolioEnabled: true,
          verificationStatus: "APPROVED",
        },
        select: {
          username: true,
          fullName: true,
          institution: true,
          department: true,
          preferredAreas: true,
        },
      })
    : null;

  if (!profile) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "64px",
            background: "#064e3b",
            color: "#ffffff",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ fontSize: 42, fontWeight: 800 }}>TuitionRaj.com</div>
          <div style={{ fontSize: 28, marginTop: 16, color: "#a7f3d0" }}>
            Rajshahi Verified Home Tutors
          </div>
        </div>
      ),
      size,
    );
  }

  const areas = profile.preferredAreas.slice(0, 4).map(getAreaLabel).join(" • ") || "Rajshahi";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #022c22 0%, #065f46 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#d1fae5" }}>TuitionRaj.com</div>
          <div
            style={{
              background: "#10b981",
              color: "#022c22",
              padding: "10px 22px",
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            Verified Tutor
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.15 }}>{profile.fullName}</div>
          <div style={{ fontSize: 30, color: "#a7f3d0" }}>
            {profile.institution}
            {profile.department ? ` • ${profile.department}` : ""}
          </div>
          <div style={{ fontSize: 24, color: "#e2e8f0", marginTop: 8 }}>Areas: {areas}</div>
        </div>

        <div style={{ fontSize: 24, color: "#6ee7b7" }}>tuitionraj.com/{profile.username}</div>
      </div>
    ),
    size,
  );
}
