import "server-only";
import { contract, type AppContract } from "@kivo/shared/contract";
import type {
  InferRouterContractErrorMap,
  ORPCErrorConstructorMap,
} from "@orpc/contract";
import { implement, type MiddlewareOptions } from "@orpc/server";
import { findVisitorByToken } from "@kivo/database";
import { isAllowedHost } from "@/lib/visitor/hosts";
import { hashVisitorSecret, readVisitorToken } from "@/lib/visitor/token";
import { getMembership, getSession } from "@/lib/auth/session";

/**
 * Initial context for every procedure. Handlers pass the request headers;
 * the server-side client passes `await headers()`.
 */
export interface BaseContext {
  headers: Headers;
}

export const os = implement(contract).$context<BaseContext>();

/*
 * `os.use` only types the errors that every procedure in the contract shares,
 * and there are none. Each base below names the procedures it serves instead.
 * At runtime a procedure gets its own error map, so this is accurate as long
 * as each base is only used on those.
 */
type AuthedErrorMap = InferRouterContractErrorMap<
  Pick<AppContract, "onboarding">
>;
type OwnerErrorMap = InferRouterContractErrorMap<Pick<AppContract, "me">>;
type VisitorErrorMap = InferRouterContractErrorMap<
  Pick<AppContract["widget"], "sendMessage">
>;

/**
 * Requires a Neon Auth session whose email is verified. The session is read
 * from the request cookies by `auth.getSession()` (next/headers), never from
 * input. Adds `user` to the context.
 */
export const authedProcedure = os.use(
  async ({
    next,
    errors,
  }: MiddlewareOptions<
    BaseContext,
    unknown,
    ORPCErrorConstructorMap<AuthedErrorMap>
  >) => {
    const { data } = await getSession();
    const user = data?.user;
    if (!user || user.emailVerified !== true) {
      throw errors.UNAUTHORIZED();
    }
    return next({
      context: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image ?? null,
        },
      },
    });
  },
);

/**
 * Authed + the owner's workspace membership. `workspaceId` comes only from the
 * membership looked up by the trusted session user id, never from input.
 */
export const ownerProcedure = authedProcedure.use(
  async ({
    context,
    next,
    errors,
  }: MiddlewareOptions<
    { user: { id: string } },
    unknown,
    ORPCErrorConstructorMap<OwnerErrorMap>
  >) => {
    const membership = await getMembership(context.user.id);
    if (!membership) {
      throw errors.NO_WORKSPACE();
    }
    return next({
      context: { workspaceId: membership.workspaceId, role: membership.role },
    });
  },
);

/**
 * Requires a visitor token (`Authorization: Bearer`) whose secret matches the
 * stored hash and whose site is still allowed, so removing a domain cuts off
 * tokens already issued. Adds the visitor and workspace the token names. Only
 * for the visitor procedures of `widget`, like `ownerProcedure` above.
 */
export const visitorProcedure = os.use(
  async ({
    context,
    next,
    errors,
  }: MiddlewareOptions<
    BaseContext,
    unknown,
    ORPCErrorConstructorMap<VisitorErrorMap>
  >) => {
    const [, token] =
      /^Bearer (.+)$/.exec(context.headers.get("authorization") ?? "") ?? [];
    const claims = token ? await readVisitorToken(token) : null;
    const visitor =
      claims &&
      (await findVisitorByToken({
        workspaceId: claims.wid,
        visitorId: claims.sub,
        tokenHash: hashVisitorSecret(claims.vsk),
      }));
    if (!visitor || !isAllowedHost(claims.host, visitor.allowedDomains)) {
      throw errors.INVALID_VISITOR();
    }
    return next({
      context: { workspaceId: claims.wid, visitorId: visitor.id },
    });
  },
);
