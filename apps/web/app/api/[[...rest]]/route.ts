import { OpenAPIHandler } from "@orpc/openapi/fetch";
import { onError } from "@orpc/server";
import { errorStatuses } from "@/lib/orpc/error-statuses";
import { logUnexpectedError } from "@/lib/orpc/log-error";
import { getOpenAPISpec } from "@/lib/orpc/openapi";
import { router } from "@/lib/orpc/router";

// `/api/auth/*` is served by the more specific `app/api/auth/[...path]` route
// (Neon Auth); this optional catch-all only receives the remaining `/api/*`.
const handler = new OpenAPIHandler(router, {
  errorStatuses,
  interceptors: [onError(logUnexpectedError("api"))],
});

async function handleRequest(request: Request) {
  const { pathname } = new URL(request.url);
  if (request.method === "GET" && pathname === "/api/openapi.json") {
    return Response.json(await getOpenAPISpec());
  }
  const { matched, response } = await handler.handle(request, {
    prefix: "/api",
    context: { headers: request.headers },
  });
  if (matched) return response;
  return Response.json(
    { defined: false, code: "NOT_FOUND", status: 404, message: "Not found" },
    { status: 404 },
  );
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const HEAD = handleRequest;
