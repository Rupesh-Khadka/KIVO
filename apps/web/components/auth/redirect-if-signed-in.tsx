import { safeReturnPath } from "@kivo/shared/auth";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { RETURN_PATH_PARAM } from "@/lib/auth/links";

/**
 * Sends an already signed-in, verified owner on from sign-in / sign-up to
 * their return path (the `(user)` layout guards then route to onboarding if
 * needed).
 * Render inside <Suspense>: it reads cookies and search params.
 */
export async function RedirectIfSignedIn({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { data } = await getSession();
  if (data?.user?.emailVerified !== true) return null;
  const value = (await searchParams)[RETURN_PATH_PARAM];
  redirect(safeReturnPath(typeof value === "string" ? value : null));
}
