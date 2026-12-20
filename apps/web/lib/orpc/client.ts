import type { contract } from "@kivo/shared/contract";
import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { ContractRouterClient } from "@orpc/contract";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";

const link = new RPCLink({
  url: "/rpc",
  origin: () => {
    if (typeof window === "undefined") {
      throw new Error(
        "The browser oRPC client cannot run on the server. Use serverClient from @/lib/orpc/server.",
      );
    }
    return window.location.origin;
  },
});

/** Browser oRPC client (typed from the contract, never imports the router). */
export const client: ContractRouterClient<typeof contract> =
  createORPCClient(link);

/** TanStack Query utils: `orpc.me.get.queryOptions()`, `.mutationOptions()`, `.key()`. */
export const orpc = createTanstackQueryUtils(client);
