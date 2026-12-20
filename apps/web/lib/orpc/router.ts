import "server-only";
import { createWorkspaceForOwner, getWorkspace } from "@kivo/database";
import { authedProcedure, os, ownerProcedure } from "./procedures";

export const router = os.router({
  onboarding: {
    createWorkspace: authedProcedure.onboarding.createWorkspace.handler(
      ({ input, context }) =>
        createWorkspaceForOwner({ userId: context.user.id, name: input.name }),
    ),
  },
  me: {
    get: ownerProcedure.me.get.handler(async ({ context }) => ({
      user: context.user,
      workspace: await getWorkspace({ workspaceId: context.workspaceId }),
    })),
  },
});

export type AppRouter = typeof router;
