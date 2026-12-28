import "server-only";
import {
  DEFAULT_GREETING,
  defaultAgentName,
  type WidgetColor,
  type WidgetPosition,
  type WidgetSettingsUpdate,
} from "@kivo/shared/widget";
import { getDb } from "../db";

/** Widget settings with the defaults filled in. */
export interface StoredWidgetSettings {
  readonly agentName: string;
  readonly agentAvatarKey: string | null;
  readonly color: WidgetColor;
  readonly position: WidgetPosition;
  readonly greeting: string;
  readonly allowedDomains: string[];
  readonly installed: boolean;
}

const COLUMNS = [
  "name",
  "agentName",
  "agentAvatarKey",
  "widgetColor",
  "widgetPosition",
  "greeting",
  "allowedDomains",
  "widgetInstalledAt",
] as const;

interface Row {
  name: string;
  agentName: string | null;
  agentAvatarKey: string | null;
  widgetColor: WidgetColor;
  widgetPosition: WidgetPosition;
  greeting: string | null;
  allowedDomains: readonly string[];
  widgetInstalledAt: Date | null;
}

function toSettings(row: Row): StoredWidgetSettings {
  return {
    agentName: row.agentName ?? defaultAgentName(row.name),
    agentAvatarKey: row.agentAvatarKey,
    color: row.widgetColor,
    position: row.widgetPosition,
    greeting: row.greeting ?? DEFAULT_GREETING,
    allowedDomains: [...row.allowedDomains],
    installed: row.widgetInstalledAt !== null,
  };
}

/** `workspaceId` must come from trusted server context, here and below. */
export async function getWidgetSettings({
  workspaceId,
}: {
  workspaceId: string;
}): Promise<StoredWidgetSettings> {
  const row = await getDb()
    .orm.public.Workspace.select(...COLUMNS)
    .where({ id: workspaceId })
    .firstOrThrow();
  return toSettings(row);
}

/**
 * The settings of a workspace named in a public widget address, or null when
 * there is no such workspace. Never returns anything a visitor may not see.
 */
export async function findWidgetSettings(
  workspaceId: string,
): Promise<StoredWidgetSettings | null> {
  const row = await getDb()
    .orm.public.Workspace.select(...COLUMNS)
    .where({ id: workspaceId })
    .first();
  return row && toSettings(row);
}

/** Records the first time the widget ran on an allowed domain. */
export async function markWidgetInstalled({
  workspaceId,
}: {
  workspaceId: string;
}): Promise<void> {
  await getDb()
    .orm.public.Workspace.where({ id: workspaceId })
    .where((workspace) => workspace.widgetInstalledAt.isNull())
    .updateAndCount({ widgetInstalledAt: new Date() });
}

/** Changes only the given fields. A blank name or greeting restores the default. */
export async function updateWidgetSettings({
  workspaceId,
  change,
}: {
  workspaceId: string;
  change: WidgetSettingsUpdate;
}): Promise<StoredWidgetSettings> {
  const { agentName, color, position, greeting, allowedDomains } = change;
  const values = {
    ...(agentName !== undefined && { agentName: agentName || null }),
    ...(color !== undefined && { widgetColor: color }),
    ...(position !== undefined && { widgetPosition: position }),
    ...(greeting !== undefined && { greeting: greeting || null }),
    ...(allowedDomains !== undefined && { allowedDomains }),
  };
  if (Object.keys(values).length === 0) {
    return getWidgetSettings({ workspaceId });
  }
  const row = await getDb()
    .orm.public.Workspace.where({ id: workspaceId })
    .select(...COLUMNS)
    .updateFirst(values);
  if (!row) throw new Error("Workspace not found.");
  return toSettings(row);
}

/**
 * Points the workspace at another avatar object (null: the generated one) and
 * returns the key it replaced, so the caller can delete that object.
 */
export async function setAgentAvatarKey({
  workspaceId,
  key,
}: {
  workspaceId: string;
  key: string | null;
}): Promise<{ settings: StoredWidgetSettings; previousKey: string | null }> {
  return getDb().transaction(async (tx) => {
    const before = await tx.orm.public.Workspace.select("agentAvatarKey")
      .where({ id: workspaceId })
      .forUpdate()
      .firstOrThrow();
    const row = await tx.orm.public.Workspace.where({ id: workspaceId })
      .select(...COLUMNS)
      .updateFirst({ agentAvatarKey: key });
    if (!row) throw new Error("Workspace not found.");
    return { settings: toSettings(row), previousKey: before.agentAvatarKey };
  });
}
