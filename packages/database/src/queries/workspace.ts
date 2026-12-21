import "server-only";
import { getDb } from "../db";

export interface Membership {
  readonly workspaceId: string;
  readonly role: "owner";
}

export interface WorkspaceSummary {
  readonly id: string;
  readonly name: string;
}

/** True for a Postgres unique violation (SQLSTATE 23505) anywhere in the cause chain. */
function isUniqueViolation(error: unknown): boolean {
  for (
    let e = error;
    e && typeof e === "object";
    e = (e as { cause?: unknown }).cause
  ) {
    const { sqlState, code } = e as { sqlState?: unknown; code?: unknown };
    if (sqlState === "23505" || code === "23505") return true;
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
  return member ? { workspaceId: member.workspaceId, role: member.role } : null;
}

/** Reads a workspace by id. `workspaceId` must come from trusted server context. */
export async function getWorkspace({
  workspaceId,
}: {
  workspaceId: string;
}): Promise<WorkspaceSummary> {
  const workspace = await getDb()
    .orm.public.Workspace.select("id", "name")
    .where({ id: workspaceId })
    .firstOrThrow();
  return { id: workspace.id, name: workspace.name };
}

async function findWorkspaceForUser(
  userId: string,
): Promise<WorkspaceSummary | null> {
  const membership = await findMembershipByUserId(userId);
  return membership ? getWorkspace(membership) : null;
}

/**
 * Creates the owner's workspace and owner membership in one transaction.
 * Idempotent: UNIQUE(members.user_id) allows one workspace per owner, so a
 * repeat or concurrent call returns the existing workspace instead.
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
    // A concurrent request created it first; ours rolled back. Return theirs.
    if (!isUniqueViolation(error)) throw error;
    const winner = await findWorkspaceForUser(input.userId);
    if (winner) return winner;
    throw error;
  }
}
