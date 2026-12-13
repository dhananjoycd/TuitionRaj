import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { sanitizePrivateVerificationMedia } from "@/lib/storage/image-sanitizer";
import { getR2Client } from "@/lib/storage/r2-client";

const localPrivateRoot = path.resolve(process.cwd(), "storage", "private-verification");

export interface StoredPrivateFile {
  storageKey: string;
  mimeType: string;
  sizeBytes: number;
  originalFilename: string;
}

export async function savePrivateVerificationFile(file: File): Promise<StoredPrivateFile> {
  const sanitized = await sanitizePrivateVerificationMedia(file);
  const objectName = `${randomUUID()}${sanitized.extension}`;
  const safeOriginal = path.basename(file.name || `document${sanitized.extension}`).slice(0, 120);
  const r2 = getR2Client();

  if (r2) {
    const storageKey = `r2-priv/${objectName}`;
    await r2.client.send(
      new PutObjectCommand({
        Bucket: r2.config.privateBucket,
        Key: storageKey,
        Body: sanitized.buffer,
        ContentType: sanitized.mimeType,
        CacheControl: "no-store, private",
      }),
    );

    return {
      storageKey,
      mimeType: sanitized.mimeType,
      sizeBytes: sanitized.sizeBytes,
      originalFilename: safeOriginal,
    };
  }

  await mkdir(localPrivateRoot, { recursive: true });
  const destination = path.resolve(localPrivateRoot, objectName);
  if (!destination.startsWith(`${localPrivateRoot}${path.sep}`)) {
    throw new Error("INVALID_STORAGE_PATH");
  }
  await writeFile(destination, sanitized.buffer, { flag: "wx" });

  return {
    storageKey: objectName,
    mimeType: sanitized.mimeType,
    sizeBytes: sanitized.sizeBytes,
    originalFilename: safeOriginal,
  };
}

export async function readPrivateVerificationFile(storageKey: string): Promise<Buffer> {
  if (storageKey.startsWith("r2-priv/")) {
    const r2 = getR2Client();
    if (!r2) throw new Error("R2_NOT_CONFIGURED");
    const response = await r2.client.send(
      new GetObjectCommand({
        Bucket: r2.config.privateBucket,
        Key: storageKey,
      }),
    );
    if (!response.Body) throw new Error("EMPTY_OBJECT_BODY");
    const bytes = await response.Body.transformToByteArray();
    return Buffer.from(bytes);
  }

  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf)$/.test(storageKey)) {
    throw new Error("INVALID_STORAGE_KEY");
  }
  const target = path.resolve(localPrivateRoot, storageKey);
  if (!target.startsWith(`${localPrivateRoot}${path.sep}`)) {
    throw new Error("INVALID_STORAGE_PATH");
  }
  return readFile(target);
}

export async function deletePrivateVerificationFile(storageKey: string): Promise<void> {
  if (!storageKey) return;

  if (storageKey.startsWith("r2-priv/")) {
    const r2 = getR2Client();
    if (!r2) return;
    await r2.client
      .send(
        new DeleteObjectCommand({
          Bucket: r2.config.privateBucket,
          Key: storageKey,
        }),
      )
      .catch(() => {});
    return;
  }

  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf)$/.test(storageKey)) return;
  const target = path.resolve(localPrivateRoot, storageKey);
  if (target.startsWith(`${localPrivateRoot}${path.sep}`)) {
    await unlink(target).catch(() => {});
  }
}

export async function listStoredPrivateObjects(): Promise<
  Array<{ storageKey: string; lastModified: Date }>
> {
  const results: Array<{ storageKey: string; lastModified: Date }> = [];

  const r2 = getR2Client();
  if (r2) {
    let continuationToken: string | undefined;
    do {
      const response = await r2.client.send(
        new ListObjectsV2Command({
          Bucket: r2.config.privateBucket,
          Prefix: "r2-priv/",
          ContinuationToken: continuationToken,
          MaxKeys: 500,
        }),
      );
      for (const obj of response.Contents ?? []) {
        if (obj.Key) {
          results.push({
            storageKey: obj.Key,
            lastModified: obj.LastModified ?? new Date(0),
          });
        }
      }
      continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined;
    } while (continuationToken);
  }

  try {
    const entries = await readdir(localPrivateRoot);
    for (const entry of entries) {
      if (!/^[a-f0-9-]{36}\.(jpg|png|webp|pdf)$/.test(entry)) continue;
      const target = path.resolve(localPrivateRoot, entry);
      if (!target.startsWith(`${localPrivateRoot}${path.sep}`)) continue;
      const info = await stat(target).catch(() => null);
      if (info && info.isFile()) {
        results.push({ storageKey: entry, lastModified: info.mtime });
      }
    }
  } catch {
    // Directory may not exist yet in environments without local uploads.
  }

  return results;
}

/**
 * Generates a short-lived signed URL (30-300s) for R2 private verification objects
 * ONLY after server-side Admin MFA + VERIFICATION_REVIEW authorization.
 */
export async function getShortLivedPrivateSignedUrl(storageKey: string): Promise<string | null> {
  if (!storageKey.startsWith("r2-priv/")) return null;
  const r2 = getR2Client();
  if (!r2) return null;

  return getSignedUrl(
    r2.client,
    new GetObjectCommand({
      Bucket: r2.config.privateBucket,
      Key: storageKey,
      ResponseCacheControl: "no-store, private",
    }),
    { expiresIn: r2.config.signedUrlTtlSeconds },
  );
}
