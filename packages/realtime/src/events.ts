import { conversationStateSchema } from "@kivo/shared/conversation";
import { z } from "zod";

export const REALTIME_PARTIES = {
  conversation: "conversation",
  workspace: "workspace",
} as const;

export const conversationStateChangedEventSchema = z.object({
  type: z.literal("conversation.state_changed"),
  conversationId: z.string(),
  state: conversationStateSchema,
});

export type ConversationStateChangedEvent = z.infer<
  typeof conversationStateChangedEventSchema
>;
