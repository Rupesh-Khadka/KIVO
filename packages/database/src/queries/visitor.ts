import "server-only";
import type { Visitor } from "@kivo/shared/conversation";
import { getDb } from "../db";

export type VisitorDetails = Partial<
  Omit<Visitor, "id" | "visitCount" | "firstSeenAt" | "lastSeenAt">
>;

/** Coming back after this long counts as another visit. */
const VISIT_GAP_MS = 30 * 60 * 1000;

/** `tokenHash` is the hash of their token's secret (none for test visitors). */
export async function createVisitor({
  workspaceId,
  tokenHash = null,
  details,
}: {
  workspaceId: string;
  tokenHash?: string | null;
  details: VisitorDetails;
}): Promise<{ id: string }> {
  const { id } = await getDb().orm.public.Visitor.create({
    ...details,
    workspaceId,
    tokenHash,
  });
  return { id };
}

/** The visitor a verified token names, if its secret is still theirs. */
export async function findVisitorByToken({
  workspaceId,
  visitorId,
  tokenHash,
}: {
  workspaceId: string;
  visitorId: string;
  tokenHash: string;
}): Promise<{ id: string; allowedDomains: string[] } | null> {
  const row = await getDb()
    .orm.public.Visitor.select("id")
    .where({ id: visitorId, workspaceId, tokenHash })
    .include("workspace", (workspace) => workspace.select("allowedDomains"))
    .first();
  if (!row?.workspace) return null;
  return { id: row.id, allowedDomains: [...row.workspace.allowedDomains] };
}

/** Refreshes a returning visitor's details, counting a new visit after a gap. */
export async function updateVisitor({
  workspaceId,
  visitorId,
  details,
}: {
  workspaceId: string;
  visitorId: string;
  details: VisitorDetails;
}): Promise<void> {
  await getDb().transaction(async (tx) => {
    const { Visitor } = tx.orm.public;
    const current = await Visitor.select("lastSeenAt", "visitCount")
      .where({ id: visitorId, workspaceId })
      .forUpdate()
      .first();
    if (!current) return;
    const now = new Date();
    const isNewVisit =
      now.getTime() - current.lastSeenAt.getTime() > VISIT_GAP_MS;
    await Visitor.where({ id: visitorId, workspaceId }).updateAndCount({
      ...details,
      lastSeenAt: now,
      ...(isNewVisit && { visitCount: current.visitCount + 1 }),
    });
  });
}
