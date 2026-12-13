import "server-only";
import sharp from "sharp";

const maxInputBytes = 5 * 1024 * 1024; // 5 MB

const allowedImageMimes = new Set(["image/jpeg", "image/png", "image/webp"]);
const allowedPrivateMimes = new Set([...allowedImageMimes, "application/pdf"]);

export function matchesFileSignature(mime: string, buffer: Buffer): boolean {
  if (buffer.length < 12) return false;
  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mime === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mime === "application/pdf") {
    return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  return false;
}

export interface SanitizedMediaResult {
  buffer: Buffer;
  mimeType: string;
  extension: string;
  sizeBytes: number;
}

/**
 * Validates, auto-orients, center-crops (640x640), re-encodes to WebP,
 * and strips all EXIF/GPS metadata for public profile photos.
 */
export async function sanitizePublicProfilePhoto(file: File): Promise<SanitizedMediaResult> {
  if (!allowedImageMimes.has(file.type)) {
    throw new Error("INVALID_FILE_TYPE");
  }
  if (file.size <= 0 || file.size > maxInputBytes) {
    throw new Error("INVALID_FILE_SIZE");
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  if (rawBuffer.length > maxInputBytes || !matchesFileSignature(file.type, rawBuffer)) {
    throw new Error("INVALID_FILE_SIGNATURE");
  }

  try {
    const cleanBuffer = await sharp(rawBuffer, { failOn: "error", limitInputPixels: 25_000_000 })
      .rotate()
      .resize(640, 640, { fit: "cover", position: "attention" })
      .webp({ quality: 82 })
      .toBuffer();

    return {
      buffer: cleanBuffer,
      mimeType: "image/webp",
      extension: ".webp",
      sizeBytes: cleanBuffer.length,
    };
  } catch {
    throw new Error("INVALID_IMAGE_DECODE");
  }
}

/**
 * Validates and sanitizes private verification evidence (ID cards, live selfies, or PDFs).
 * Images are re-encoded to WebP (max 1600px) with all EXIF metadata stripped.
 */
export async function sanitizePrivateVerificationMedia(file: File): Promise<SanitizedMediaResult> {
  if (!allowedPrivateMimes.has(file.type)) {
    throw new Error("INVALID_FILE_TYPE");
  }
  if (file.size <= 0 || file.size > maxInputBytes) {
    throw new Error("INVALID_FILE_SIZE");
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  if (rawBuffer.length > maxInputBytes || !matchesFileSignature(file.type, rawBuffer)) {
    throw new Error("INVALID_FILE_SIGNATURE");
  }

  if (file.type === "application/pdf") {
    return {
      buffer: rawBuffer,
      mimeType: "application/pdf",
      extension: ".pdf",
      sizeBytes: rawBuffer.length,
    };
  }

  try {
    const cleanBuffer = await sharp(rawBuffer, { failOn: "error", limitInputPixels: 25_000_000 })
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();

    return {
      buffer: cleanBuffer,
      mimeType: "image/webp",
      extension: ".webp",
      sizeBytes: cleanBuffer.length,
    };
  } catch {
    throw new Error("INVALID_IMAGE_DECODE");
  }
}
