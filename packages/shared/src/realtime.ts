import { z } from "zod";
import { conversationChangeSchema, visitorChangeSchema } from "./conversation";

/** `aud` of the short-lived token that opens a socket. */
export const REALTIME_AUDIENCE = "realtime";

/**
 * Claims of the token. An owner (`sub` is their user id) may join their
 * workspace room, a visitor (`sub` is the visitor id) one conversation room.
 */
export const realtimeTokenClaimsSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("owner"), workspaceId: z.uuid() }),
  z.object({ role: z.literal("visitor"), conversationId: z.uuid() }),
]);
export type RealtimeTokenClaims = z.infer<typeof realtimeTokenClaimsSchema>;

/*
 * The Worker validates events against the schemas below, so redeploy it
 * whenever they change.
 */

/** Events of the `workspace` room (room name = workspace id), owner only. */
export const workspaceEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("conversation.changed"),
    ...conversationChangeSchema.shape,
  }),
]);
export type WorkspaceEvent = z.infer<typeof workspaceEventSchema>;

/** Events of the `conversation` room (room name = conversation id). */
export const conversationEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("conversation.changed"),
    ...visitorChangeSchema.shape,
  }),
]);
export type ConversationEvent = z.infer<typeof conversationEventSchema>;
