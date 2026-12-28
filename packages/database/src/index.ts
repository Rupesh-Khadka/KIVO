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
export {
  type ActingMember,
  addVisitorMessage,
  type ConversationFailure,
  type ConversationResult,
  getConversation,
  getVisitorThread,
  listConversations,
  markConversationRead,
  moveConversation,
  replyToConversation,
} from "./queries/conversation";
export {
  createVisitor,
  findVisitorByToken,
  updateVisitor,
  type VisitorDetails,
} from "./queries/visitor";
export {
  findWidgetSettings,
  getWidgetSettings,
  markWidgetInstalled,
  setAgentAvatarKey,
  type StoredWidgetSettings,
  updateWidgetSettings,
} from "./queries/widget";
