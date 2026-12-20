import "server-only";
import { contract, type AppContract } from "@kivo/shared/contract";
import type {
  InferRouterContractErrorMap,
  ORPCErrorConstructorMap,
} from "@orpc/contract";
import { implement, type MiddlewareOptions } from "@orpc/server";
import { getMembership, getSession } from "@/lib/auth/session";

/**
 * Initial context for every procedure. Handlers pass the request headers;
 * the server-side client passes `await headers()`.
 */
export interface BaseContext {
  headers: Headers;
}

export const os = implement(contract).$context<BaseContext>();

/**
 * Requires a Neon Auth session whose email is verified. The session is read
 * from the request cookies by `auth.getSession()` (next/headers), never from
 * input. Adds `user` to the context.
 */
export const authedProcedure = os.use(async ({ next, errors }) => {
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
});

/**
 * Errors of the procedures that `ownerProcedure` serves. `os.use` only types
 * the errors every contract procedure shares, and `onboarding.createWorkspace`
 * has no `NO_WORKSPACE`; at runtime each procedure gets its own error map, so
 * this is accurate as long as `ownerProcedure` is only used on these routers.
 */
type OwnerErrorMap = InferRouterContractErrorMap<
  Pick<AppContract, "me" | "workspace">
>;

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
