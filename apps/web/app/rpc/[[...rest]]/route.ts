import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { errorStatuses } from "@/lib/orpc/error-statuses";
import { logUnexpectedError } from "@/lib/orpc/log-error";
import { router } from "@/lib/orpc/router";

const handler = new RPCHandler(router, {
  errorStatuses,
  interceptors: [onError(logUnexpectedError("rpc"))],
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
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const HEAD = handleRequest;
