import "server-only";
import {
  type ConversationChange,
  visitorChangeSchema,
} from "@kivo/shared/conversation";
import type { ConversationEvent, WorkspaceEvent } from "@kivo/shared/realtime";
import { requireEnv } from "@/lib/env";

const PUBLISH_TIMEOUT_MS = 3000;

/**
 * Sends an event to everyone in a room. It never throws: the data is already
 * in Postgres, so a failed delivery is logged and clients catch up on their
 * next load. Returns whether it arrived.
 */
async function publish(
  room: `workspace/${string}` | `conversation/${string}`,
  event: WorkspaceEvent | ConversationEvent,
): Promise<boolean> {
  try {
    const response = await fetch(
      new URL(`/parties/${room}`, requireEnv("REALTIME_URL")),
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${requireEnv("REALTIME_PUBLISH_SECRET")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
        signal: AbortSignal.timeout(PUBLISH_TIMEOUT_MS),
      },
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return true;
  } catch (error) {
    console.error(`[realtime] publishing ${event.type} failed:`, error);
    return false;
  }
}

/**
 * Sends a saved change to the owner's dashboard and, when it added messages,
 * to the visitor. Visitors get only what `visitorChangeSchema` lets through.
 */
export async function publishChange(
  workspaceId: string,
  change: ConversationChange,
): Promise<boolean> {
  const type = "conversation.changed";
  const deliveries = [publish(`workspace/${workspaceId}`, { type, ...change })];
  if (change.messages.length > 0) {
    deliveries.push(
      publish(`conversation/${change.conversation.id}`, {
        type,
        ...visitorChangeSchema.parse(change),
      }),
    );
  }
  return (await Promise.all(deliveries)).every(Boolean);
}
