import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";

/** Sign-in page; also the param the sign-in page reads (via `safeReturnPath`). */
const LOGIN_PATH = "/auth/sign-in";
const RETURN_PATH_PARAM = "redirectTo";

/**
 * Neon Auth route protection. Only checks that a session exists; the
 * emailVerified + workspace checks are enforced server-side by the dashboard
 * gate and oRPC procedures, never here. It also completes the OAuth/magic-link
 * session-verifier exchange, so auth pages must stay in the matcher.
 */
const authMiddleware = auth.middleware({
  loginUrl: LOGIN_PATH,
  publicRoutes: ["/"],
});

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

/**
 * The SDK redirects to the login URL without a return path (it only copies
 * the original query string). Replace that with `?redirectTo=<path+query>`.
 */
function withReturnPath(req: NextRequest, res: NextResponse): NextResponse {
  const location = res.headers.get("location");
  if (!location || res.status < 300 || res.status >= 400) return res;
  const target = new URL(location, req.url);
  if (
    target.origin !== req.nextUrl.origin ||
    target.pathname !== LOGIN_PATH ||
    req.nextUrl.pathname === LOGIN_PATH
  ) {
    return res;
  }
  const login = new URL(LOGIN_PATH, req.url);
  const returnPath = `${req.nextUrl.pathname}${req.nextUrl.search}`;
  if (returnPath !== "/dashboard") {
    login.searchParams.set(RETURN_PATH_PARAM, returnPath);
  }
  const redirect = NextResponse.redirect(login, res.status);
  for (const cookie of res.headers.getSetCookie()) {
    redirect.headers.append("Set-Cookie", cookie);
  }
  return redirect;
}

/** Composable entry: more response steps (e.g. widget CSP) can chain here. */
export default async function proxy(req: NextRequest): Promise<NextResponse> {
  if (isJsonApi(req.nextUrl.pathname)) return NextResponse.next();
  const res = await authMiddleware(req);
  return withReturnPath(req, res);
}

export const config = {
  // Skip Next assets and public files (anything with a file extension, e.g.
  // /robots.txt, /embed.js) so they are never redirected to sign-in.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.[a-zA-Z0-9]+$).*)"],
};
