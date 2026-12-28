import type { contract } from "@kivo/shared/contract";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { ContractRouterClient } from "@orpc/contract";

/**
 * The visitor token, kept in the iframe's own storage. Browsers can block
 * that storage inside another site; the chat then lasts until a reload.
 */
export function visitorStorage(workspaceId: string) {
  const memory = new Map<string, string>();
  const keyOf = (name: string) => `kivo:${name}:${workspaceId}`;
  return {
    get(name: "token" | "seen"): string | null {
      try {
        return localStorage.getItem(keyOf(name)) ?? memory.get(name) ?? null;
      } catch {
        return memory.get(name) ?? null;
      }
    },
    set(name: "token" | "seen", value: string) {
      memory.set(name, value);
      try {
        localStorage.setItem(keyOf(name), value);
      } catch {
        // Blocked or full: `memory` has it.
      }
    },
  };
}
export type VisitorStorage = ReturnType<typeof visitorStorage>;

/** oRPC client that signs its calls with the visitor token instead of cookies. */
export function visitorClient(
  storage: VisitorStorage,
): ContractRouterClient<typeof contract> {
  return createORPCClient(
    new RPCLink({
      url: "/rpc",
      origin: () => window.location.origin,
      headers: () => {
        const token = storage.get("token");
        return token ? { authorization: `Bearer ${token}` } : {};
      },
    }),
  );
}
