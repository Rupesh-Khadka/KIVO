import "server-only";
import {
  REALTIME_AUDIENCE,
  type RealtimeTokenClaims,
} from "@kivo/shared/realtime";
import { SignJWT } from "jose";
import { requireEnv } from "@/lib/env";

/**
 * A 60-second token that opens one room once. `subject` and every id in the
 * claims must come from the verified session or visitor token.
 */
export function createRealtimeToken(
  subject: string,
  claims: RealtimeTokenClaims,
): Promise<string> {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(subject)
    .setAudience(REALTIME_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(new TextEncoder().encode(requireEnv("REALTIME_TOKEN_SECRET")));
}
