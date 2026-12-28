import { COMMON_ERROR_STATUSES, onError, ORPCError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { router } from "@/lib/orpc/router";

const handler = new RPCHandler(router, {
  // Contract error codes → HTTP statuses (UNAUTHORIZED is 401 by default).
  errorStatuses: {
    ...COMMON_ERROR_STATUSES,
    NO_WORKSPACE: 403,
    DOMAIN_NOT_ALLOWED: 403,
    INVALID_VISITOR: 401,
    CONVERSATION_NOT_FOUND: 404,
    INVALID_STATE: 409,
    INVALID_UPLOAD: 422,
  },
  interceptors: [
    // Log only unexpected errors, not contract errors like UNAUTHORIZED.
    onError((error) => {
      if (error instanceof ORPCError && error.defined) return;
      console.error("[rpc]", error);
    }),
  ],
});

async function handleRequest(request: Request) {
  const { matched, response } = await handler.handle(request, {
    prefix: "/rpc",
    context: { headers: request.headers },
  });
  if (matched) return response;
  return new Response("Not found", { status: 404 });
}

export const GET = handleRequest;
export const POST = handleRequest;
