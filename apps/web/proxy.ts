import { findWidgetSettings } from "@kivo/database";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { PATHNAME_HEADER } from "@/lib/auth/links";
import { auth } from "@/lib/auth/server";
import { frameAncestors } from "@/lib/visitor/hosts";

/**
 * The proxy holds no route rules. Which pages need a session is decided by
 * folder: everything in `app/(user)` is locked by its layouts (see
 * `lib/auth/guards.ts`), everything else is public. Here it only:
 *
 * 1. Keeps the Neon Auth session fresh (refreshes the signed session-data
 *    cookie) and completes the OAuth / magic-link session-verifier exchange.
 * 2. Passes the requested path to the layouts (`PATHNAME_HEADER`), so a
 *    signed-out visitor returns to that page after sign-in.
 * 3. Limits which websites may embed the widget page (`frame-ancestors`).
 */
const LOGIN_PATH = "/auth/sign-in";
const authMiddleware = auth.middleware({ loginUrl: LOGIN_PATH });

/**
 * JSON APIs (`/rpc`, `/api/*`, including `/api/auth`) must reach their handlers so
 * they answer 401 themselves instead of being redirected to an HTML page.
 */
function isJsonApi(pathname: string): boolean {
  if (pathname === "/rpc" || pathname.startsWith("/rpc/")) return true;
  // Includes /api/auth: the Neon route handler does its own work, and the
  // middleware would only add a redundant session lookup there.
  return pathname === "/api" || pathname.startsWith("/api/");
}

/** The request with `PATHNAME_HEADER` set to its path and query. */
function withPathname(req: NextRequest): NextRequest {
  const headers = new Headers(req.headers);
  headers.set(PATHNAME_HEADER, `${req.nextUrl.pathname}${req.nextUrl.search}`);
  return new NextRequest(req, { headers });
}

/**
 * The Neon middleware sends every visitor without a session to the login
 * page. Route protection lives in the `(user)` layouts instead, so let those
 * requests through, keeping any cookies it set (e.g. clearing a stale session).
 */
function passLoginRedirect(req: NextRequest, res: NextResponse): NextResponse {
  const location = res.headers.get("location");
  if (!location) return res;
  const target = new URL(location, req.url);
  if (target.origin !== req.nextUrl.origin || target.pathname !== LOGIN_PATH) {
    return res; // e.g. the OAuth verifier exchange redirect
  }
  const next = NextResponse.next({ request: { headers: req.headers } });
  for (const cookie of res.headers.getSetCookie()) {
    next.headers.append("Set-Cookie", cookie);
  }
  return next;
}

const WIDGET_PAGE = /^\/widget\/([^/]+)\/?$/;

/** The widget page is public, but may only be framed by the owner's sites. */
async function widgetPage(workspaceId: string): Promise<NextResponse> {
  const settings = z.uuid().safeParse(workspaceId).success
    ? await findWidgetSettings(workspaceId)
    : null;
  const response = NextResponse.next();
  response.headers.set(
    "Content-Security-Policy",
    frameAncestors(settings?.allowedDomains ?? []),
  );
  return response;
}

export default async function proxy(req: NextRequest): Promise<NextResponse> {
  const [, workspaceId] = WIDGET_PAGE.exec(req.nextUrl.pathname) ?? [];
  if (workspaceId) return widgetPage(workspaceId);
  if (isJsonApi(req.nextUrl.pathname)) return NextResponse.next();
  const forwarded = withPathname(req);
  return passLoginRedirect(forwarded, await authMiddleware(forwarded));
}

export const config = {
  // Skip Next assets and public files (anything with a file extension, e.g.
  // /robots.txt, /embed.js).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
