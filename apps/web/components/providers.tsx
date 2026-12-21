"use client";

import { ORPCError } from "@orpc/client";
import { QueryCache, QueryClientProvider } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { authHref } from "@/lib/auth/links";
import { makeQueryClient } from "@/lib/orpc/query-client";

let browserQueryClient: ReturnType<typeof makeQueryClient> | undefined;

/** Set by `Providers` to Next's router, so the handler below can navigate. */
let replaceRoute: ((href: string) => void) | undefined;

/**
 * The global 401 handler. The `(user)` layouts only check on a full page load
 * (layouts don't re-render on client navigation), so a session that expires
 * mid-visit is caught here instead: any query that fails with UNAUTHORIZED
 * sends the owner to sign-in (and back afterwards), and NO_WORKSPACE sends
 * them to onboarding. Mutations handle their own errors.
 */
function handleQueryError(error: unknown) {
  if (!(error instanceof ORPCError) || !error.defined) return;
  const here = `${window.location.pathname}${window.location.search}`;
  if (error.code === "UNAUTHORIZED") {
    replaceRoute?.(authHref("/auth/sign-in", { redirectTo: here }));
  } else if (error.code === "NO_WORKSPACE" && here !== "/onboarding") {
    replaceRoute?.("/onboarding");
  }
}

function getQueryClient() {
  // Server render: always a fresh client so requests never share cache.
  if (typeof window === "undefined") return makeQueryClient();
  // Browser: one client for the app's lifetime (survives Suspense re-mounts).
  browserQueryClient ??= makeQueryClient(
    new QueryCache({ onError: handleQueryError }),
  );
  return browserQueryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    replaceRoute = router.replace;
  }, [router]);
  const queryClient = getQueryClient();
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
