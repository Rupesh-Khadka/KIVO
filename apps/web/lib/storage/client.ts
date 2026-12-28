import "server-only";
import { S3Client } from "@aws-sdk/client-s3";
import { requireEnv } from "@/lib/env";

/** Public-read bucket for agent avatars. */
export const PROFILE_IMAGES_BUCKET = "profile-images";

let client: S3Client | undefined;

/** Neon Object Storage client, created on first use. */
export function getStorage(): S3Client {
  client ??= new S3Client({
    endpoint: requireEnv("AWS_ENDPOINT_URL_S3"),
    region: requireEnv("AWS_REGION"),
    credentials: {
      accessKeyId: requireEnv("AWS_ACCESS_KEY_ID"),
      secretAccessKey: requireEnv("AWS_SECRET_ACCESS_KEY"),
    },
    forcePathStyle: true,
    // Otherwise the presigner signs the checksum of an empty body, and every
    // browser upload fails.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return client;
}
