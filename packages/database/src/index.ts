// Server-only database access layer (Prisma 8 + Neon Postgres + pgvector).
// Every workspace-scoped query must require WorkspaceScope to enforce tenant isolation.
import "server-only";

export type { WorkspaceScope } from "./scope";
export {
  createWorkspaceForOwner,
  findMembershipByUserId,
  getWorkspace,
  renameWorkspace,
  type MemberRole,
  type Membership,
  type WorkspaceSummary,
} from "./workspaces";
