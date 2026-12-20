import { oc } from "@orpc/contract";
import { openapi } from "@orpc/openapi";
import { z } from "zod";
import { workspaceNameInputSchema } from "./workspace";

/**
 * oRPC v2 contract for the KIVO owner API. Implemented in apps/web and served
 * at `/rpc` (RPCHandler) and `/api` (OpenAPIHandler). No path may start with
 * `/auth`: `/api/auth/*` belongs to Neon Auth.
 *
 * Errors are declared on every procedure so clients receive typed errors.
 * HTTP statuses are set by the handlers' `errorStatuses` (UNAUTHORIZED → 401,
 * NO_WORKSPACE → 403).
 */
const authed = oc.errors({
  UNAUTHORIZED: { message: "Sign in with a verified email to continue." },
});
const base = authed.errors({
  NO_WORKSPACE: { message: "Create your workspace to continue." },
});

export const workspaceSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});
export type Workspace = z.infer<typeof workspaceSchema>;

export const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable(),
});
export type SessionUser = z.infer<typeof sessionUserSchema>;

export const meSchema = z.object({
  user: sessionUserSchema,
  workspace: workspaceSchema,
});
export type Me = z.infer<typeof meSchema>;

export const contract = {
  onboarding: {
    // Runs before a workspace exists, so it can never throw NO_WORKSPACE.
    createWorkspace: authed
      .meta(
        openapi({
          method: "POST",
          path: "/onboarding/workspace",
          tags: ["Onboarding"],
          summary: "Create the owner's workspace (idempotent)",
        }),
      )
      .input(workspaceNameInputSchema)
      .output(workspaceSchema),
  },
  me: {
    get: base
      .meta(
        openapi({
          method: "GET",
          path: "/me",
          tags: ["Me"],
          summary: "Current owner and workspace",
        }),
      )
      .output(meSchema),
  },
  workspace: {
    rename: base
      .meta(
        openapi({
          method: "PATCH",
          path: "/workspace",
          tags: ["Workspace"],
          summary: "Rename the owner's workspace",
        }),
      )
      .input(workspaceNameInputSchema)
      .output(workspaceSchema),
  },
};

export type AppContract = typeof contract;
