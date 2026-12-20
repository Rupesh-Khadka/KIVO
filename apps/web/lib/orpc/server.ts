import "server-only";
import { createRouterClient } from "@orpc/server";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { headers } from "next/headers";
import { cache } from "react";
import { makeQueryClient } from "./query-client";
import { router } from "./router";

/**
 * Server-side oRPC client: calls procedures in-process (no HTTP) with the
 * incoming request's headers, so the same auth middleware runs. Use it in
 * Server Components (inside <Suspense>) to gate pages or prefetch.
 */
export const serverClient = createRouterClient(router, {
  context: async () => ({ headers: await headers() }),
});

/** TanStack Query utils over the server client; keys match the browser `orpc`. */
export const serverOrpc = createTanstackQueryUtils(serverClient);

/** One QueryClient per request for prefetch + <HydrationBoundary>. */
export const getQueryClient = cache(makeQueryClient);
