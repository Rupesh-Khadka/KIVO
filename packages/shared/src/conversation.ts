import { z } from "zod";

export const CONVERSATION_STATES = [
  "ai",
  "waiting",
  "human",
  "closed",
] as const;
export type ConversationState = (typeof CONVERSATION_STATES)[number];

export const HANDOFF_REASONS = [
  "low_confidence",
  "no_relevant_knowledge",
  "visitor_requested",
  "agent_off",
] as const;
export type HandoffReason = (typeof HANDOFF_REASONS)[number];

export const SYSTEM_EVENTS = [
  "greeting",
  "handed_off",
  "taken_over",
  "handed_back",
  "closed",
] as const;
export type SystemEvent = (typeof SYSTEM_EVENTS)[number];

export const MESSAGE_MAX_LENGTH = 4000;

/** Moves the owner can make by hand, and the states each one starts from (PRD, Flow C). */
export const OWNER_TRANSITIONS = {
  human: ["ai", "waiting"],
  ai: ["human"],
  closed: ["ai", "waiting", "human"],
} as const satisfies Partial<
  Record<ConversationState, readonly ConversationState[]>
>;
export type OwnerTransition = keyof typeof OWNER_TRANSITIONS;

/** Anonymous visitor details (PRD, section 4). `country` is an ISO 3166 code. */
export const visitorSchema = z.object({
  id: z.uuid(),
  country: z.string().nullable(),
  city: z.string().nullable(),
  timezone: z.string().nullable(),
  language: z.string().nullable(),
  device: z.string().nullable(),
  browser: z.string().nullable(),
  os: z.string().nullable(),
  page: z.string().nullable(),
  referrer: z.string().nullable(),
  visitCount: z.number().int(),
  firstSeenAt: z.coerce.date(),
  lastSeenAt: z.coerce.date(),
});
export type Visitor = z.infer<typeof visitorSchema>;

export const messageSchema = z.object({
  id: z.uuid(),
  author: z.enum(["visitor", "agent", "member", "system"]),
  body: z.string(),
  /** Set only on `system` messages. */
  event: z.enum(SYSTEM_EVENTS).nullable(),
  handoffReason: z.enum(HANDOFF_REASONS).nullable(),
  declined: z.boolean(),
  /** The member behind a `member` message or a move they made. */
  senderName: z.string().nullable(),
  senderImage: z.string().nullable(),
  createdAt: z.coerce.date(),
});
export type Message = z.infer<typeof messageSchema>;

/** A conversation as the inbox list shows it. */
export const conversationSummarySchema = z.object({
  id: z.uuid(),
  state: z.enum(CONVERSATION_STATES),
  handoffReason: z.enum(HANDOFF_REASONS).nullable(),
  /** The visitor wrote something the owner hasn't seen and has to answer. */
  unread: z.boolean(),
  /** Body of the newest message that isn't a system notice. */
  preview: z.string(),
  lastMessageAt: z.coerce.date(),
  createdAt: z.coerce.date(),
  visitor: visitorSchema,
});
export type ConversationSummary = z.infer<typeof conversationSummarySchema>;

/** A change to one conversation: its new summary and the messages it added. */
export const conversationChangeSchema = z.object({
  conversation: conversationSummarySchema,
  messages: z.array(messageSchema),
});
export type ConversationChange = z.infer<typeof conversationChangeSchema>;

export const conversationIdInputSchema = z.object({ id: z.uuid() });

export const messageBodySchema = z
  .string()
  .trim()
  .min(1, "Write a message.")
  .max(MESSAGE_MAX_LENGTH, `Use at most ${MESSAGE_MAX_LENGTH} characters.`)
  .refine((body) => !body.includes("\u0000"));

/** What the visitor may see of a message. */
export const visitorMessageSchema = messageSchema.pick({
  id: true,
  author: true,
  body: true,
  event: true,
  senderName: true,
  senderImage: true,
  createdAt: true,
});
export type VisitorMessage = z.infer<typeof visitorMessageSchema>;

/** The visitor's latest conversation, or one that just changed. */
export const visitorConversationSchema = conversationSummarySchema.pick({
  id: true,
  state: true,
});

export const visitorChangeSchema = z.object({
  conversation: visitorConversationSchema,
  messages: z.array(visitorMessageSchema),
});
export type VisitorChange = z.infer<typeof visitorChangeSchema>;

/**
 * Everything the widget shows: messages of all the visitor's conversations,
 * oldest first, because earlier ones stay above a new one (PRD, Flow C).
 */
export const visitorThreadSchema = z.object({
  conversation: visitorConversationSchema.nullable(),
  messages: z.array(visitorMessageSchema),
});
export type VisitorThread = z.infer<typeof visitorThreadSchema>;
