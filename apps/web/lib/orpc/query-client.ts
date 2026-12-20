import { createHydrationOptions } from "@orpc/tanstack-query";
import {
  defaultShouldDehydrateQuery,
  QueryClient,
} from "@tanstack/react-query";

const hydration = createHydrationOptions();

/**
 * QueryClient factory shared by the server (per request) and the browser
 * (singleton). Uses oRPC's serializer so Dates etc. survive hydration, and
 * dehydrates pending queries so prefetches can stream.
 */
export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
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
