import "server-only";
import {
  DeleteObjectCommand,
  HeadObjectCommand,
  NotFound,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  AVATAR_EXTENSIONS,
  AVATAR_MAX_BYTES,
  type AvatarMimeType,
} from "@kivo/shared/widget";
import { requireEnv } from "@/lib/env";
import { getStorage, PROFILE_IMAGES_BUCKET as Bucket } from "./client";

const UPLOAD_EXPIRES_SECONDS = 120;
// Safe to cache forever: every upload gets a new key.
const CACHE_CONTROL = "public, max-age=31536000, immutable";

const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const FILE_NAME = new RegExp(
  `^${UUID}\\.(?:${Object.values(AVATAR_EXTENSIONS).join("|")})$`,
);

const avatarPrefix = (workspaceId: string) =>
  `workspaces/${workspaceId}/agent-avatar/`;

/** Presigns a PUT to a new key under the workspace's own prefix. */
export async function presignAvatarUpload(
  workspaceId: string,
  contentType: AvatarMimeType,
) {
  const key = `${avatarPrefix(workspaceId)}${crypto.randomUUID()}.${AVATAR_EXTENSIONS[contentType]}`;
  const url = await getSignedUrl(
    getStorage(),
    new PutObjectCommand({
      Bucket,
      Key: key,
      ContentType: contentType,
      CacheControl: CACHE_CONTROL,
    }),
    {
      expiresIn: UPLOAD_EXPIRES_SECONDS,
      signableHeaders: new Set(["content-type", "cache-control", "host"]),
    },
  );
  return {
    key,
    url,
    headers: { "Content-Type": contentType, "Cache-Control": CACHE_CONTROL },
  };
}

/**
 * Checks what was really uploaded, because a presigned PUT can't limit size.
 * Only keys this workspace could have been given are looked at, and an object
 * that breaks the rules is deleted.
 */
export async function verifyAvatarUpload(
  workspaceId: string,
  key: string,
): Promise<boolean> {
  const prefix = avatarPrefix(workspaceId);
  if (!key.startsWith(prefix) || !FILE_NAME.test(key.slice(prefix.length))) {
    return false;
  }
  try {
    const { ContentLength = 0, ContentType = "" } = await getStorage().send(
      new HeadObjectCommand({ Bucket, Key: key }),
    );
    if (
      ContentLength > 0 &&
      ContentLength <= AVATAR_MAX_BYTES &&
      Object.hasOwn(AVATAR_EXTENSIONS, ContentType)
    ) {
      return true;
    }
  } catch (error) {
    if (error instanceof NotFound) return false;
    throw error;
  }
  await deleteAvatar(key);
  return false;
}

/** Best effort: a failure is logged and leaves an unused object behind. */
export async function deleteAvatar(key: string): Promise<void> {
  try {
    await getStorage().send(new DeleteObjectCommand({ Bucket, Key: key }));
  } catch (error) {
    console.error("[storage] deleting an avatar failed:", error);
  }
}

export function avatarUrl(key: string): string {
  return `${requireEnv("STORAGE_PUBLIC_BASE_URL")}/${Bucket}/${key}`;
}
