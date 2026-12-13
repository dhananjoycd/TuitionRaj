import "server-only";
import { S3Client } from "@aws-sdk/client-s3";

export interface R2Configuration {
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBucket: string;
  privateBucket: string;
  publicBaseUrl: string;
  signedUrlTtlSeconds: number;
}

const globalForR2 = globalThis as unknown as { r2Client?: S3Client };

export function getR2Config(): R2Configuration | null {
  const endpoint = process.env.R2_ENDPOINT?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    return null;
  }

  const publicBucket = process.env.R2_PUBLIC_BUCKET?.trim() || "tutioraj-profile-public";
  const privateBucket = process.env.R2_PRIVATE_BUCKET?.trim() || "tuitionraj-verification-private";
  const publicBaseUrl = (process.env.R2_PUBLIC_BASE_URL?.trim() || "https://images.tuitionraj.com").replace(/\/+$/, "");

  const parsedTtl = Number.parseInt(process.env.R2_SIGNED_URL_TTL_SECONDS ?? "120", 10);
  const signedUrlTtlSeconds =
    Number.isSafeInteger(parsedTtl) && parsedTtl >= 30 && parsedTtl <= 300 ? parsedTtl : 120;

  return {
    endpoint,
    accessKeyId,
    secretAccessKey,
    publicBucket,
    privateBucket,
    publicBaseUrl,
    signedUrlTtlSeconds,
  };
}

export function getR2Client(): { client: S3Client; config: R2Configuration } | null {
  const config = getR2Config();
  if (!config) return null;

  if (!globalForR2.r2Client) {
    globalForR2.r2Client = new S3Client({
      region: "auto",
      endpoint: config.endpoint,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }

  return { client: globalForR2.r2Client, config };
}

export function resolvePublicProfilePhotoUrl(storageKey: string | null | undefined): string | null {
  if (!storageKey) return null;
  if (storageKey.startsWith("local-pub/")) {
    return `/api/public-media/${encodeURIComponent(storageKey.slice("local-pub/".length))}`;
  }
  const baseUrl = (process.env.R2_PUBLIC_BASE_URL?.trim() || "https://images.tuitionraj.com").replace(/\/+$/, "");
  return `${baseUrl}/${storageKey.replace(/^\/+/, "")}`;
}
