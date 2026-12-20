import { ORPCError } from "@orpc/server";

/** Logs unexpected handler errors; expected (contract-defined) errors such as UNAUTHORIZED are not logged. */
export function logUnexpectedError(scope: string) {
  return (error: unknown) => {
    if (error instanceof ORPCError && error.defined) return;
    console.error(`[${scope}]`, error);
  };
}
