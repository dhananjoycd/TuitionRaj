import { ImageResponse } from "next/og";
import { getAreaLabel } from "@/lib/areas";
import { getPrisma } from "@/lib/prisma";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function TuitionOpportunityOgImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const prisma = getPrisma();
  const tuition = /^[a-zA-Z0-9_-]{10,40}$/.test(id)
    ? await prisma.guardianRequest.findFirst({
        where: { id, status: "PUBLISHED" },
        select: {
          referenceCode: true,
          area: true,
          classLevel: true,
          subjects: true,
          budgetRange: true,
        },
      })
    : null;

  if (!tuition) {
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
          <div style={{ fontSize: 44, fontWeight: 800 }}>TuitionRaj.com</div>
          <div style={{ fontSize: 28, marginTop: 14, color: "#a7f3d0" }}>
            Rajshahi Live Tuition Board
          </div>
        </div>
      ),
      size,
    );
  }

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
          background: "linear-gradient(135deg, #064e3b 0%, #047857 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: "#d1fae5" }}>TuitionRaj.com</div>
          <div
            style={{
              background: "#ffffff",
              color: "#064e3b",
              padding: "10px 22px",
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 800,
            }}
          >
            {tuition.referenceCode}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ fontSize: 50, fontWeight: 800 }}>
            {tuition.classLevel} • {getAreaLabel(tuition.area)}
          </div>
          <div style={{ fontSize: 30, color: "#d1fae5" }}>
            Subjects: {tuition.subjects.slice(0, 5).join(", ")}
          </div>
          <div style={{ fontSize: 28, color: "#fde68a", fontWeight: 700 }}>
            Salary: {tuition.budgetRange || "Negotiable"}
          </div>
        </div>

        <div style={{ fontSize: 22, color: "#a7f3d0" }}>
          Apply now at tuitionraj.com/opportunities
        </div>
      </div>
    ),
    size,
  );
}
