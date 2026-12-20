import { z } from "zod";

export const conversationStateSchema = z.enum([
  "ai",
  "waiting",
  "human",
  "closed",
]);
export type ConversationState = z.infer<typeof conversationStateSchema>;

export const handoffReasonSchema = z.enum([
  "low_confidence",
  "no_relevant_knowledge",
  "visitor_requested",
  "agent_off",
]);
export type HandoffReason = z.infer<typeof handoffReasonSchema>;

export const messageAuthorSchema = z.enum([
  "visitor",
  "agent",
  "member",
  "system",
]);
export type MessageAuthor = z.infer<typeof messageAuthorSchema>;

export const SAFETY_LIMITS = {
  maxFileSizeBytes: 10 * 1024 * 1024,
  maxAvatarSizeBytes: 2 * 1024 * 1024,
  maxTextSourceChars: 50_000,
  maxChatMessageChars: 4_000,
} as const;
