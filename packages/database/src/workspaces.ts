import "server-only";
import { getDb } from "./db";
import type { WorkspaceScope } from "./scope";

export type MemberRole = "owner";

export interface Membership {
  readonly workspaceId: string;
  readonly role: MemberRole;
}

export interface WorkspaceSummary {
  readonly id: string;
  readonly name: string;
}

const UNIQUE_VIOLATION = "23505";
const MEMBER_USER_ID_KEY = "members_user_id_key";

/**
 * True when `error` (or any error in its `cause` chain) is a unique violation
 * on UNIQUE(members.user_id). A violation that names a different constraint
 * is not ours to swallow; one that names no constraint is accepted.
 */
function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && current; depth++) {
    if (typeof current !== "object") return false;
    const record = current as {
      sqlState?: unknown;
      code?: unknown;
      constraint?: unknown;
      cause?: unknown;
    };
    if (
      record.sqlState === UNIQUE_VIOLATION ||
      record.code === UNIQUE_VIOLATION
    ) {
      return (
        typeof record.constraint !== "string" ||
        record.constraint === MEMBER_USER_ID_KEY
      );
    }
    current = record.cause;
  }
  return false;
}

/**
 * Looks up the membership of a Neon Auth user id.
 * `userId` must come from the verified session, never from client input.
 */
export async function findMembershipByUserId(
  userId: string,
): Promise<Membership | null> {
  const member = await getDb()
    .orm.public.Member.select("workspaceId", "role")
    .where({ userId })
    .first();
  if (!member) return null;
  return { workspaceId: member.workspaceId, role: member.role };
}

async function findWorkspaceForUser(
  userId: string,
): Promise<WorkspaceSummary | null> {
  const membership = await findMembershipByUserId(userId);
  if (!membership) return null;
  return getWorkspace({ workspaceId: membership.workspaceId });
}

/**
 * Creates the owner's single workspace and owner membership in one
 * transaction. Idempotent and race-safe: UNIQUE(members.user_id) guarantees one
 * workspace per owner, so a second or concurrent call returns the existing
 * workspace instead of creating another.
 */
export async function createWorkspaceForOwner(input: {
  userId: string;
  name: string;
}): Promise<WorkspaceSummary> {
  const existing = await findWorkspaceForUser(input.userId);
  if (existing) return existing;

  try {
    return await getDb().transaction(async (tx) => {
      const workspace = await tx.orm.public.Workspace.create({
        name: input.name,
      });
      await tx.orm.public.Member.create({
        workspaceId: workspace.id,
        userId: input.userId,
        role: "owner",
      });
      return { id: workspace.id, name: workspace.name };
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    // A concurrent request won the race; its transaction committed first and
    // ours rolled back (no orphan workspace). Return the winner's workspace.
    const winner = await findWorkspaceForUser(input.userId);
    if (winner) return winner;
    throw error;
  }
}

/** Reads the scoped workspace. Throws if it does not exist. */
export async function getWorkspace(
  scope: WorkspaceScope,
): Promise<WorkspaceSummary> {
  const workspace = await getDb()
    .orm.public.Workspace.select("id", "name")
    .where({ id: scope.workspaceId })
    .firstOrThrow();
  return { id: workspace.id, name: workspace.name };
}

/** Renames the scoped workspace. */
export async function renameWorkspace(
  scope: WorkspaceScope,
  name: string,
): Promise<WorkspaceSummary> {
  const updated = await getDb()
    .orm.public.Workspace.where({ id: scope.workspaceId })
    .updateFirst({ name });
  if (!updated) {
    throw new Error("Workspace not found.");
  }
  return { id: updated.id, name: updated.name };
}
