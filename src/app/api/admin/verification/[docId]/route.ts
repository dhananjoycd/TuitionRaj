import { NextResponse } from "next/server";
import { UserRole } from "@/generated/prisma/client";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";
import { getShortLivedPrivateSignedUrl, readPrivateVerificationFile } from "@/lib/storage/private-storage";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ docId: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const prisma = getPrisma();
  const reviewer = await prisma.user.findFirst({
    where: {
      id: session.user.id,
      role: UserRole.ADMIN,
      mfaEnabled: true,
      permissions: { some: { permission: "VERIFICATION_REVIEW" } },
    },
    select: { id: true },
  });
  if (!reviewer) {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const { docId } = await context.params;
  if (!/^[a-zA-Z0-9_-]{10,40}$/.test(docId)) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const doc = await prisma.tutorVerificationDocument.findUnique({
    where: { id: docId },
    select: {
      id: true,
      storageKey: true,
      mimeType: true,
      originalFilename: true,
      tutorProfileId: true,
    },
  });
  if (!doc) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const url = new URL(request.url);
  const preferSigned = url.searchParams.get("mode") === "signed";
  if (preferSigned) {
    const signedUrl = await getShortLivedPrivateSignedUrl(doc.storageKey);
    if (signedUrl) {
      await prisma.adminAuditLog.create({
        data: {
          actorId: reviewer.id,
          action: "VIEW_TUTOR_VERIFICATION_DOCUMENT_SIGNED",
          resourceType: "TUTOR_VERIFICATION_DOCUMENT",
          resourceId: doc.id,
        },
      });
      return NextResponse.redirect(signedUrl, {
        status: 307,
        headers: { "Cache-Control": "no-store, private" },
      });
    }
  }

  let fileBytes: Buffer;
  try {
    fileBytes = await readPrivateVerificationFile(doc.storageKey);
  } catch {
    return NextResponse.json({ message: "File unavailable" }, { status: 404 });
  }

  await prisma.adminAuditLog.create({
    data: {
      actorId: reviewer.id,
      action: "VIEW_TUTOR_VERIFICATION_DOCUMENT",
      resourceType: "TUTOR_VERIFICATION_DOCUMENT",
      resourceId: doc.id,
    },
  });

  return new NextResponse(new Uint8Array(fileBytes), {
    status: 200,
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Disposition": `inline; filename="${doc.originalFilename.replace(/["\r\n]/g, "_")}"`,
      "Cache-Control": "no-store, private",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
