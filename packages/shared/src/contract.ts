import { oc } from "@orpc/contract";
import { z } from "zod";
import { workspaceNameInputSchema } from "./workspace";

/**
 * oRPC contract for the KIVO owner API, implemented in apps/web and served at
 * `/rpc`. Errors are declared per procedure so clients get typed errors; the
 * route maps them to HTTP statuses (UNAUTHORIZED → 401, NO_WORKSPACE → 403).
 */
const authed = oc.errors({
  UNAUTHORIZED: { message: "Sign in with a verified email to continue." },
});
const owner = authed.errors({
  NO_WORKSPACE: { message: "Create your workspace to continue." },
});

const workspaceSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});

export const contract = {
  onboarding: {
    // Runs before a workspace exists, so it can never throw NO_WORKSPACE.
    createWorkspace: authed
      .input(workspaceNameInputSchema)
      .output(workspaceSchema),
  },
  me: {
    get: owner.output(
      z.object({
        user: z.object({
          id: z.string(),
          name: z.string(),
          email: z.string(),
          image: z.string().nullable(),
        }),
        workspace: workspaceSchema,
      }),
    ),
  },
};

export type AppContract = typeof contract;
