import "server-only";
import { findMembershipByUserId } from "@kivo/database";
import { cache } from "react";
import { auth } from "@/lib/auth/server";

/**
 * Per-request memoized reads. In a Server Component render the gate and the
 * prefetched oRPC call share one session read and one membership lookup; in
 * route handlers `cache` is a pass-through.
 */
export const getSession = cache(() => auth.getSession());

/** `userId` must come from the verified session, never from client input. */
export const getMembership = cache((userId: string) =>
  findMembershipByUserId(userId),
);
