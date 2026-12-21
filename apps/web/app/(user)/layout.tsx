import { Suspense } from "react";
import { AppShell } from "@/components/app/app-shell";
import { SignOutButton } from "@/components/app/sign-out-button";
import { requireUser } from "@/lib/auth/guards";

/** Redirects anyone who may not see the requested page; renders nothing. */
async function UserGuard() {
  await requireUser();
  return null;
}

/**
 * Protects every page in `(user)`: any page placed in this folder is covered,
 * with nothing to add to the page or to a route list. The guard runs beside
 * the page (inside <Suspense>) so the shell paints at once.
 */
export default function UserLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell actions={<SignOutButton />}>
      <Suspense fallback={null}>
        <UserGuard />
      </Suspense>
      {children}
    </AppShell>
  );
}
