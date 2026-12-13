import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { sanitizePublicProfilePhoto } from "@/lib/storage/image-sanitizer";
import { getR2Client } from "@/lib/storage/r2-client";

const localPublicRoot = path.resolve(process.cwd(), "storage", "public-profile");

export async function savePublicProfilePhoto(file: File): Promise<{
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
}> {
  const sanitized = await sanitizePublicProfilePhoto(file);
  const objectName = `${randomUUID()}${sanitized.extension}`;
  const r2 = getR2Client();

  if (r2) {
    const storageKey = `avatars/${objectName}`;
    await r2.client.send(
      new PutObjectCommand({
        Bucket: r2.config.publicBucket,
        Key: storageKey,
        Body: sanitized.buffer,
        ContentType: sanitized.mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
    return {
      storageKey,
      mimeType: sanitized.mimeType,
      sizeBytes: sanitized.sizeBytes,
    };
  }

  await mkdir(localPublicRoot, { recursive: true });
  const destination = path.resolve(localPublicRoot, objectName);
  if (!destination.startsWith(`${localPublicRoot}${path.sep}`)) {
    throw new Error("INVALID_STORAGE_PATH");
  }
  await writeFile(destination, sanitized.buffer, { flag: "wx" });

  return {
    storageKey: `local-pub/${objectName}`,
    mimeType: sanitized.mimeType,
    sizeBytes: sanitized.sizeBytes,
  };
}

export async function readLocalPublicProfilePhoto(filename: string): Promise<Buffer> {
  if (!/^[a-f0-9-]{36}\.webp$/.test(filename)) {
    throw new Error("INVALID_STORAGE_KEY");
  }
  const target = path.resolve(localPublicRoot, filename);
  if (!target.startsWith(`${localPublicRoot}${path.sep}`)) {
    throw new Error("INVALID_STORAGE_PATH");
  }
  return readFile(target);
}

export async function deletePublicProfilePhoto(storageKey: string): Promise<void> {
  if (!storageKey) return;
  if (storageKey.startsWith("local-pub/")) {
    const filename = storageKey.slice("local-pub/".length);
    if (!/^[a-f0-9-]{36}\.webp$/.test(filename)) return;
    const target = path.resolve(localPublicRoot, filename);
    if (target.startsWith(`${localPublicRoot}${path.sep}`)) {
      await unlink(target).catch(() => {});
    }
    return;
  }

  const r2 = getR2Client();
  if (r2 && storageKey.startsWith("avatars/")) {
    await r2.client
      .send(new DeleteObjectCommand({ Bucket: r2.config.publicBucket, Key: storageKey }))
      .catch(() => {});
  }
}
