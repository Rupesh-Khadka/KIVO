import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authHref, PATHNAME_HEADER } from "@/lib/auth/links";
import { getMembership, getSession } from "@/lib/auth/session";

const ONBOARDING_PATH = "/onboarding";

/**
 * The one lock for every page in `app/(user)`, run from its layout:
 *
 * - signed out → sign-in (with a return path)
 * - email not verified → verify-email
 * - no workspace → onboarding
 * - has a workspace but on onboarding → dashboard
 *
 * It steers pages only: every data read is checked again by the oRPC
 * procedures, and an expired session met during client navigation is caught
 * by the global 401 handler in `components/providers.tsx`. It reads request
 * cookies, so render it inside <Suspense>.
 */
export async function requireUser(): Promise<void> {
  const path = (await headers()).get(PATHNAME_HEADER);
  const { data } = await getSession();
  const user = data?.user;

  if (!user) redirect(authHref("/auth/sign-in", { redirectTo: path }));
  if (user.emailVerified !== true) {
    redirect(authHref("/auth/verify-email", { email: user.email, send: "1" }));
  }

  const onOnboarding = path?.split("?")[0] === ONBOARDING_PATH;
  const hasWorkspace = Boolean(await getMembership(user.id));
  if (!hasWorkspace && !onOnboarding) redirect(ONBOARDING_PATH);
  if (hasWorkspace && onOnboarding) redirect("/dashboard");
}
