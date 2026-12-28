import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { z } from "zod";
import { requireEnv } from "@/lib/env";

const AUDIENCE = "widget";
const LIFETIME = "30d";
const RENEW_AFTER_SECONDS = 24 * 60 * 60;

const claimsSchema = z.object({
  /** Visitor id. */
  sub: z.uuid(),
  /** Workspace id. */
  wid: z.uuid(),
  /** The site the token was issued for. */
  host: z.string(),
  /** The visitor's secret. The database keeps only its hash. */
  vsk: z.string(),
  iat: z.number(),
});
type VisitorClaims = z.infer<typeof claimsSchema>;

const key = () => new TextEncoder().encode(requireEnv("VISITOR_TOKEN_SECRET"));

export const newVisitorSecret = () => randomBytes(32).toString("base64url");

export const hashVisitorSecret = (secret: string) =>
  createHash("sha256").update(secret).digest("hex");

export function signVisitorToken({
  sub,
  ...claims
}: Omit<VisitorClaims, "iat">): Promise<string> {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sub)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(LIFETIME)
    .sign(key());
}

/** The claims of a token we signed that hasn't expired, otherwise null. */
export async function readVisitorToken(
  token: string,
): Promise<VisitorClaims | null> {
  const secret = key();
  try {
    const { payload } = await jwtVerify(token, secret, {
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    return claimsSchema.safeParse(payload).data ?? null;
  } catch {
    return null;
  }
}

export const isDueForRenewal = ({ iat }: VisitorClaims) =>
  Date.now() / 1000 - iat > RENEW_AFTER_SECONDS;
