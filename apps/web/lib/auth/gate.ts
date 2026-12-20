import "server-only";
import { redirect } from "next/navigation";
import { getMembership, getSession } from "@/lib/auth/session";

export interface GateUser {
  id: string;
  name: string;
  email: string;
}

type GateState =
  | { kind: "signed-out" }
  | { kind: "unverified"; user: GateUser }
  | { kind: "no-workspace"; user: GateUser }
  | { kind: "ready"; user: GateUser; workspaceId: string };

/**
 * Server-side owner gate. Reads the session from request cookies (so callers
 * must render inside <Suspense>) and the membership by the trusted session
 * user id. This, not proxy.ts, is the security boundary for owner pages.
 */
async function readGateState(): Promise<GateState> {
  const { data } = await getSession();
  const sessionUser = data?.user;
  if (!sessionUser) return { kind: "signed-out" };
  const user: GateUser = {
    id: sessionUser.id,
    name: sessionUser.name,
    email: sessionUser.email,
  };
  if (sessionUser.emailVerified !== true) return { kind: "unverified", user };
  const membership = await getMembership(user.id);
  if (!membership) return { kind: "no-workspace", user };
  return { kind: "ready", user, workspaceId: membership.workspaceId };
}

function verifyEmailPath(email: string) {
  return `/auth/verify-email?${new URLSearchParams({ email, send: "1" })}`;
}

/** For `/dashboard`: returns only when the owner has a verified session and a workspace. */
export async function requireOwner() {
  const state = await readGateState();
  switch (state.kind) {
    case "signed-out":
      redirect("/auth/sign-in");
    case "unverified":
      redirect(verifyEmailPath(state.user.email));
    case "no-workspace":
      redirect("/onboarding");
    case "ready":
      return state;
  }
}

/** For `/onboarding`: returns only for a verified owner who has no workspace yet. */
export async function requireOnboarding() {
  const state = await readGateState();
  switch (state.kind) {
    case "signed-out":
      redirect("/auth/sign-in?redirectTo=%2Fonboarding");
    case "unverified":
      redirect(verifyEmailPath(state.user.email));
    case "ready":
      redirect("/dashboard");
    case "no-workspace":
      return state;
  }
}
