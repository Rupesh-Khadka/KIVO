import { oc } from "@orpc/contract";
import { z } from "zod";
import {
  conversationChangeSchema,
  conversationIdInputSchema,
  conversationSummarySchema,
  messageBodySchema,
  messageSchema,
  visitorChangeSchema,
  visitorThreadSchema,
} from "./conversation";
import {
  avatarUploadInputSchema,
  widgetPageSchema,
  widgetSettingsSchema,
  widgetSettingsUpdateSchema,
  widgetStartInputSchema,
} from "./widget";
import { workspaceNameInputSchema } from "./workspace";

/**
 * oRPC contract for the dashboard and the visitor widget, implemented in apps/web and served at
 * `/rpc`. Errors are declared per procedure so clients get typed errors; the
 * route maps them to HTTP statuses (UNAUTHORIZED → 401, NO_WORKSPACE → 403).
 */
const authed = oc.errors({
  UNAUTHORIZED: { message: "Sign in with a verified email to continue." },
});
const owner = authed.errors({
  NO_WORKSPACE: { message: "Create your workspace to continue." },
});

const conversation = owner.errors({
  CONVERSATION_NOT_FOUND: { message: "This conversation doesn't exist." },
});
const conversationMove = conversation.errors({
  INVALID_STATE: { message: "This conversation has already moved on." },
});

/** Visitors carry a visitor token (`Authorization: Bearer`), not a session. */
const visitor = oc.errors({
  INVALID_VISITOR: { message: "Start a new chat session to continue." },
});

const workspaceSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});

export const contract = {
  onboarding: {
    // Runs before a workspace exists, so it can never throw NO_WORKSPACE.
    createWorkspace: authed
      .input(workspaceNameInputSchema)
      .output(workspaceSchema),
  },
  me: {
    get: owner.output(
      z.object({
        user: z.object({
          id: z.string(),
          name: z.string(),
          email: z.string(),
          image: z.string().nullable(),
        }),
        workspace: workspaceSchema,
      }),
    ),
  },
  widget: {
    getSettings: owner.output(widgetSettingsSchema.extend({ id: z.uuid() })),
    updateSettings: owner
      .input(widgetSettingsUpdateSchema)
      .output(widgetSettingsSchema),
    // The browser PUTs the file to `url` with exactly `headers`, then confirms.
    createAvatarUpload: owner.input(avatarUploadInputSchema).output(
      z.object({
        key: z.string(),
        url: z.string(),
        headers: z.record(z.string(), z.string()),
      }),
    ),
    confirmAvatarUpload: owner
      .errors({
        INVALID_UPLOAD: {
          message: "Use a PNG, JPEG, WebP or GIF image up to 2 MB.",
        },
      })
      .input(z.object({ key: z.string().max(300) }))
      .output(widgetSettingsSchema),
    removeAvatar: owner.output(widgetSettingsSchema),

    // The visitor's side. `start` issues or renews their token and loads
    // everything they see, so the widget also calls it to catch up.
    start: oc
      .errors({
        DOMAIN_NOT_ALLOWED: {
          message: "This widget isn't allowed on this website.",
        },
      })
      .input(widgetStartInputSchema)
      .output(z.object({ token: z.string(), thread: visitorThreadSchema })),
    sendMessage: visitor
      .input(
        widgetPageSchema
          .pick({ page: true })
          .extend({ body: messageBodySchema }),
      )
      .output(visitorChangeSchema),
    // For the visitor's latest conversation. Null while they have none.
    getRealtimeToken: visitor.output(
      z.object({ token: z.string(), conversationId: z.uuid() }).nullable(),
    ),
  },
  conversations: {
    // Every open conversation and the newest closed ones, latest first.
    list: owner
      .input(z.object({ search: z.string().trim().max(200).default("") }))
      .output(z.array(conversationSummarySchema)),
    get: conversation.input(conversationIdInputSchema).output(
      z.object({
        conversation: conversationSummarySchema,
        messages: z.array(messageSchema),
      }),
    ),
    // Replying in `ai` or `waiting` also takes the conversation over.
    reply: conversationMove
      .input(conversationIdInputSchema.extend({ body: messageBodySchema }))
      .output(conversationChangeSchema),
    move: conversationMove
      .input(
        conversationIdInputSchema.extend({
          to: z.enum(["human", "ai", "closed"]),
        }),
      )
      .output(conversationChangeSchema),
    markRead: conversation
      .input(conversationIdInputSchema)
      .output(conversationSummarySchema),
  },
  realtime: {
    // Opens the workspace room once; a reconnect asks for a fresh token.
    getToken: owner.output(
      z.object({ token: z.string(), workspaceId: z.uuid() }),
    ),
  },
};

export type AppContract = typeof contract;
