import "server-only";
import {
  addVisitorMessage,
  type ConversationFailure,
  createVisitor,
  createWorkspaceForOwner,
  findVisitorByToken,
  findWidgetSettings,
  getConversation,
  getVisitorThread,
  getWidgetSettings,
  getWorkspace,
  listConversations,
  markConversationRead,
  markWidgetInstalled,
  moveConversation,
  replyToConversation,
  setAgentAvatarKey,
  type StoredWidgetSettings,
  updateVisitor,
  updateWidgetSettings,
} from "@kivo/database";
import {
  type ConversationChange,
  visitorChangeSchema,
} from "@kivo/shared/conversation";
import type { WidgetSettings } from "@kivo/shared/widget";
import { publishChange } from "@/lib/realtime/publish";
import { createRealtimeToken } from "@/lib/realtime/token";
import {
  avatarUrl,
  deleteAvatar,
  presignAvatarUpload,
  verifyAvatarUpload,
} from "@/lib/storage/avatar";
import { pageLabel, visitorDetails } from "@/lib/visitor/details";
import { isAllowedHost, isDevelopmentHost } from "@/lib/visitor/hosts";
import {
  hashVisitorSecret,
  isDueForRenewal,
  newVisitorSecret,
  readVisitorToken,
  signVisitorToken,
} from "@/lib/visitor/token";
import {
  authedProcedure,
  os,
  ownerProcedure,
  visitorProcedure,
} from "./procedures";

function toWidgetSettings({
  agentAvatarKey,
  ...settings
}: StoredWidgetSettings): WidgetSettings {
  return {
    ...settings,
    agentAvatarUrl: agentAvatarKey && avatarUrl(agentAvatarKey),
  };
}

/** Saves the new avatar first, and only then deletes the one it replaced. */
async function replaceAvatar(workspaceId: string, key: string | null) {
  const { settings, previousKey } = await setAgentAvatarKey({
    workspaceId,
    key,
  });
  if (previousKey && previousKey !== key) await deleteAvatar(previousKey);
  return toWidgetSettings(settings);
}

/** Tells everyone else who has the conversation open about a saved change. */
async function announce(workspaceId: string, change: ConversationChange) {
  await publishChange(workspaceId, change);
  return change;
}

/** How the owner appears on their messages and notices. */
const asMember = (user: {
  id: string;
  name: string;
  image: string | null;
}) => ({ userId: user.id, name: user.name, image: user.image });

function conversationError(
  reason: ConversationFailure,
  errors: { CONVERSATION_NOT_FOUND: () => Error; INVALID_STATE: () => Error },
): Error {
  return reason === "not_found"
    ? errors.CONVERSATION_NOT_FOUND()
    : errors.INVALID_STATE();
}

export const router = os.router({
  onboarding: {
    createWorkspace: authedProcedure.onboarding.createWorkspace.handler(
      ({ input, context }) =>
        createWorkspaceForOwner({ userId: context.user.id, name: input.name }),
    ),
  },
  me: {
    get: ownerProcedure.me.get.handler(async ({ context }) => ({
      user: context.user,
      workspace: await getWorkspace({ workspaceId: context.workspaceId }),
    })),
  },
  widget: {
    getSettings: ownerProcedure.widget.getSettings.handler(
      async ({ context: { workspaceId } }) => ({
        id: workspaceId,
        ...toWidgetSettings(await getWidgetSettings({ workspaceId })),
      }),
    ),
    updateSettings: ownerProcedure.widget.updateSettings.handler(
      async ({ input, context: { workspaceId } }) =>
        toWidgetSettings(
          await updateWidgetSettings({ workspaceId, change: input }),
        ),
    ),
    createAvatarUpload: ownerProcedure.widget.createAvatarUpload.handler(
      ({ input, context }) =>
        presignAvatarUpload(context.workspaceId, input.contentType),
    ),
    confirmAvatarUpload: ownerProcedure.widget.confirmAvatarUpload.handler(
      async ({ input, context: { workspaceId }, errors }) => {
        if (!(await verifyAvatarUpload(workspaceId, input.key))) {
          throw errors.INVALID_UPLOAD();
        }
        return replaceAvatar(workspaceId, input.key);
      },
    ),
    removeAvatar: ownerProcedure.widget.removeAvatar.handler(({ context }) =>
      replaceAvatar(context.workspaceId, null),
    ),
    start: os.widget.start.handler(async ({ input, context, errors }) => {
      const { workspaceId, host } = input;
      const settings = await findWidgetSettings(workspaceId);
      if (!settings || !isAllowedHost(host, settings.allowedDomains)) {
        throw errors.DOMAIN_NOT_ALLOWED();
      }
      const details = visitorDetails(context.headers, input);

      const claims = input.token ? await readVisitorToken(input.token) : null;
      const returning =
        claims?.wid === workspaceId
          ? await findVisitorByToken({
              workspaceId,
              visitorId: claims.sub,
              tokenHash: hashVisitorSecret(claims.vsk),
            })
          : null;

      let visitorId: string;
      let token = input.token;
      if (claims && returning) {
        visitorId = returning.id;
        await updateVisitor({ workspaceId, visitorId, details });
        // The secret stays the same, so other tabs aren't signed out.
        if (isDueForRenewal(claims) || claims.host !== host) {
          token = await signVisitorToken({ ...claims, host });
        }
      } else {
        const vsk = newVisitorSecret();
        ({ id: visitorId } = await createVisitor({
          workspaceId,
          tokenHash: hashVisitorSecret(vsk),
          details,
        }));
        token = await signVisitorToken({
          sub: visitorId,
          wid: workspaceId,
          host,
          vsk,
        });
      }
      if (!settings.installed && !isDevelopmentHost(host)) {
        await markWidgetInstalled({ workspaceId });
      }
      return {
        token: token!,
        thread: await getVisitorThread({ workspaceId, visitorId }),
      };
    }),
    sendMessage: visitorProcedure.widget.sendMessage.handler(
      async ({ input, context: { workspaceId, visitorId } }) => {
        const page = pageLabel(input.page);
        if (page) {
          await updateVisitor({ workspaceId, visitorId, details: { page } });
        }
        const change = await addVisitorMessage({
          workspaceId,
          visitorId,
          body: input.body,
        });
        await publishChange(workspaceId, change);
        return visitorChangeSchema.parse(change);
      },
    ),
    getRealtimeToken: visitorProcedure.widget.getRealtimeToken.handler(
      async ({ context: { workspaceId, visitorId } }) => {
        const { conversation } = await getVisitorThread({
          workspaceId,
          visitorId,
        });
        if (!conversation) return null;
        return {
          conversationId: conversation.id,
          token: await createRealtimeToken(visitorId, {
            role: "visitor",
            conversationId: conversation.id,
          }),
        };
      },
    ),
  },
  conversations: {
    list: ownerProcedure.conversations.list.handler(({ input, context }) =>
      listConversations({
        workspaceId: context.workspaceId,
        search: input.search,
      }),
    ),
    get: ownerProcedure.conversations.get.handler(
      async ({ input, context: { workspaceId }, errors }) => {
        const found = await getConversation({ workspaceId, id: input.id });
        if (!found) throw errors.CONVERSATION_NOT_FOUND();
        return found;
      },
    ),
    reply: ownerProcedure.conversations.reply.handler(
      async ({ input, context: { workspaceId, user }, errors }) => {
        const result = await replyToConversation({
          workspaceId,
          member: asMember(user),
          ...input,
        });
        if (!result.ok) throw conversationError(result.reason, errors);
        return announce(workspaceId, result.value);
      },
    ),
    move: ownerProcedure.conversations.move.handler(
      async ({ input, context: { workspaceId, user }, errors }) => {
        const result = await moveConversation({
          workspaceId,
          member: asMember(user),
          ...input,
        });
        if (!result.ok) throw conversationError(result.reason, errors);
        return announce(workspaceId, result.value);
      },
    ),
    markRead: ownerProcedure.conversations.markRead.handler(
      async ({ input, context: { workspaceId }, errors }) => {
        const conversation = await markConversationRead({
          workspaceId,
          id: input.id,
        });
        if (!conversation) throw errors.CONVERSATION_NOT_FOUND();
        await announce(workspaceId, { conversation, messages: [] });
        return conversation;
      },
    ),
  },
  realtime: {
    getToken: ownerProcedure.realtime.getToken.handler(
      async ({ context: { workspaceId, user } }) => ({
        workspaceId,
        token: await createRealtimeToken(user.id, {
          role: "owner",
          workspaceId,
        }),
      }),
    ),
  },
});
