import { isDefinedError } from "@orpc/client";
import { createHydrationOptions } from "@orpc/tanstack-query";
import {
  defaultShouldDehydrateQuery,
  QueryClient,
  type QueryCache,
} from "@tanstack/react-query";

const hydration = createHydrationOptions();

/**
 * QueryClient factory shared by the server (per request) and the browser
 * (singleton). Uses oRPC's serializer so Dates etc. survive hydration, and
 * dehydrates pending queries so prefetches can stream. Contract errors
 * (UNAUTHORIZED, NO_WORKSPACE) are final, so they are never retried. The
 * browser passes a `queryCache` that handles them (`components/providers.tsx`).
 */
export function makeQueryClient(queryCache?: QueryCache) {
  return new QueryClient({
    ...(queryCache ? { queryCache } : {}),
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: (failureCount, error) =>
          !isDefinedError(error) && failureCount < 3,
      },
      dehydrate: {
        ...hydration.dehydrate,
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
      hydrate: hydration.hydrate,
    },
  });
}
