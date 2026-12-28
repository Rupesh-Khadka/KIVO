/**
 * Lets the browser upload avatars straight to the `profile-images` bucket.
 * Run once per Neon branch, and again when the app's address changes:
 *
 *   pnpm --filter @kivo/web storage:cors [extra-origin ...]
 */
import { PutBucketCorsCommand } from "@aws-sdk/client-s3";
import { requireEnv } from "@/lib/env";
import { getStorage, PROFILE_IMAGES_BUCKET } from "@/lib/storage/client";

const origins = [
  new URL(requireEnv("NEXT_PUBLIC_APP_URL")).origin,
  ...process.argv.slice(2),
];
await getStorage().send(
  new PutBucketCorsCommand({
    Bucket: PROFILE_IMAGES_BUCKET,
    CORSConfiguration: {
      CORSRules: [
        {
          AllowedOrigins: origins,
          AllowedMethods: ["PUT", "GET", "HEAD"],
          AllowedHeaders: ["content-type", "cache-control"],
          MaxAgeSeconds: 3600,
        },
      ],
    },
  }),
);
console.log(`${PROFILE_IMAGES_BUCKET} accepts uploads from:`, origins);
