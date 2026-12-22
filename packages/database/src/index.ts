// Server-only database access (Prisma 8 + Neon Postgres).
// Workspace-scoped reads take a `workspaceId` from trusted server context only.
import "server-only";

export {
  createWorkspaceForOwner,
  findMembershipByUserId,
  getWorkspace,
  type Membership,
  type WorkspaceSummary,
} from "./queries/workspace";
