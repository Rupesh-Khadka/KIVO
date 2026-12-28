import "server-only";
import {
  type ConversationChange,
  type ConversationState,
  type ConversationSummary,
  type HandoffReason,
  type Message,
  OWNER_TRANSITIONS,
  type OwnerTransition,
  type SystemEvent,
  type Visitor,
} from "@kivo/shared/conversation";
import { DEFAULT_GREETING } from "@kivo/shared/widget";
import { or } from "@prisma/orm-postgres/orm-client";
import { type Db, getDb } from "../db";
import { isUniqueViolation } from "../errors";

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
type Orm = Db["orm"] | Tx["orm"];

/** How many closed conversations the inbox lists. Open ones are never cut off. */
const CLOSED_LIMIT = 100;

/** Why an owner's change to a conversation was refused. */
export type ConversationFailure = "not_found" | "invalid_state";
export type ConversationResult<T> =
  { ok: true; value: T } | { ok: false; reason: ConversationFailure };

const EVENT_FOR: Record<OwnerTransition, SystemEvent> = {
  human: "taken_over",
  ai: "handed_back",
  closed: "closed",
};

const VISITOR_COLUMNS = [
  "id",
  "country",
  "city",
  "timezone",
  "language",
  "device",
  "browser",
  "os",
  "page",
  "referrer",
  "visitCount",
  "firstSeenAt",
  "lastSeenAt",
] as const;

/** Conversations of one workspace with their visitor and newest real message. */
function summaries(orm: Orm, workspaceId: string) {
  return orm.public.Conversation.where({ workspaceId })
    .include("visitor", (visitor) => visitor.select(...VISITOR_COLUMNS))
    .include("messages", (messages) =>
      messages
        .select("body")
        .where((message) => message.author.neq("system"))
        .orderBy([(m) => m.createdAt.desc(), (m) => m.id.desc()])
        .limit(1),
    );
}

interface SummaryRow {
  id: string;
  state: ConversationState;
  handoffReason: HandoffReason | null;
  lastMessageAt: Date;
  lastVisitorMessageAt: Date | null;
  ownerReadAt: Date | null;
  createdAt: Date;
  visitor: Visitor | null;
  messages: readonly { body: string }[];
}

function toSummary(row: SummaryRow): ConversationSummary {
  if (!row.visitor) throw new Error(`Conversation ${row.id} has no visitor.`);
  const waitsForOwner = row.state === "waiting" || row.state === "human";
  return {
    id: row.id,
    state: row.state,
    handoffReason: row.handoffReason,
    unread:
      waitsForOwner &&
      row.lastVisitorMessageAt !== null &&
      (row.ownerReadAt === null || row.lastVisitorMessageAt > row.ownerReadAt),
    preview: row.messages[0]?.body ?? "",
    lastMessageAt: row.lastMessageAt,
    createdAt: row.createdAt,
    visitor: row.visitor,
  };
}

async function findSummary(
  orm: Orm,
  workspaceId: string,
  id: string,
): Promise<ConversationSummary | null> {
  const row = await summaries(orm, workspaceId).where({ id }).first();
  return row ? toSummary(row) : null;
}

const MESSAGE_COLUMNS = [
  "id",
  "author",
  "body",
  "event",
  "handoffReason",
  "declined",
  "senderName",
  "senderImage",
  "createdAt",
] as const;

/** The member making a change, as their message or notice records them. */
export interface ActingMember {
  readonly userId: string;
  readonly name: string;
  readonly image: string | null;
}

const signedBy = ({ userId, name, image }: ActingMember) => ({
  memberUserId: userId,
  senderName: name,
  senderImage: image,
});

type NewMessage = Pick<Message, "author"> &
  Partial<
    Pick<
      Message,
      "body" | "event" | "handoffReason" | "senderName" | "senderImage"
    >
  > & {
    memberUserId?: string;
  };

/** Saves messages in order, 1 ms apart so sorting by time keeps that order. */
async function addMessages(
  tx: Tx,
  conversation: { id: string; workspaceId: string },
  messages: readonly NewMessage[],
  at: Date,
): Promise<{ saved: Message[]; lastAt: Date }> {
  const saved: Message[] = [];
  let lastAt = at;
  for (const [index, message] of messages.entries()) {
    lastAt = new Date(at.getTime() + index);
    saved.push(
      await tx.orm.public.Message.select(...MESSAGE_COLUMNS).create({
        ...message,
        conversationId: conversation.id,
        workspaceId: conversation.workspaceId,
        createdAt: lastAt,
      }),
    );
  }
  return { saved, lastAt };
}

/** Never earlier than the conversation's newest message, whatever the clocks say. */
function nextTime(lastMessageAt: Date): Date {
  return new Date(Math.max(Date.now(), lastMessageAt.getTime() + 1));
}

/** `workspaceId` must come from trusted server context, here and below. */
export async function listConversations({
  workspaceId,
  search = "",
}: {
  workspaceId: string;
  search?: string;
}): Promise<ConversationSummary[]> {
  const base = summaries(getDb().orm, workspaceId).orderBy([
    (c) => c.lastMessageAt.desc(),
    (c) => c.id.desc(),
  ]);
  // `%`, `_` and `\` are typed text here, not LIKE wildcards.
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  const matching = search
    ? base.where((c) =>
        or(
          c.messages.some((message) => message.body.ilike(pattern)),
          c.visitor.some((visitor) => visitor.city.ilike(pattern)),
        ),
      )
    : base;
  const [open, closed] = await Promise.all([
    matching.where((c) => c.state.neq("closed")).all(),
    matching.where({ state: "closed" }).limit(CLOSED_LIMIT).all(),
  ]);
  return [...open, ...closed]
    .map(toSummary)
    .sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());
}

/** One conversation with its whole thread, oldest first. */
export async function getConversation({
  workspaceId,
  id,
}: {
  workspaceId: string;
  id: string;
}): Promise<ConversationChange | null> {
  const { orm } = getDb();
  const [conversation, messages] = await Promise.all([
    findSummary(orm, workspaceId, id),
    orm.public.Message.select(...MESSAGE_COLUMNS)
      .where({ workspaceId, conversationId: id })
      .orderBy([(m) => m.createdAt.asc(), (m) => m.id.asc()])
      .all(),
  ]);
  return conversation && { conversation, messages: [...messages] };
}

/** Marks everything the visitor has written so far as seen by the owner. */
export async function markConversationRead({
  workspaceId,
  id,
}: {
  workspaceId: string;
  id: string;
}): Promise<ConversationSummary | null> {
  const { orm } = getDb();
  // The newest visitor message, not "now", so clocks don't matter.
  await orm.public.Conversation.where({ workspaceId, id }).updateAndCount(
    (c) => ({ ownerReadAt: c.lastVisitorMessageAt }),
  );
  return findSummary(orm, workspaceId, id);
}

/**
 * Runs an owner's change with the conversation row locked, so two changes (or
 * a visitor's message) at the same moment are applied one after the other.
 */
async function changeConversation(
  input: { workspaceId: string; id: string },
  plan: (state: ConversationState) => {
    state: ConversationState;
    messages: NewMessage[];
  } | null,
): Promise<ConversationResult<ConversationChange>> {
  const { workspaceId, id } = input;
  return getDb().transaction(async (tx) => {
    const current = await tx.orm.public.Conversation.where({ workspaceId, id })
      .forUpdate()
      .first();
    if (!current) return { ok: false, reason: "not_found" };
    const next = plan(current.state);
    if (!next) return { ok: false, reason: "invalid_state" };

    const { saved, lastAt } = await addMessages(
      tx,
      current,
      next.messages,
      nextTime(current.lastMessageAt),
    );
    await tx.orm.public.Conversation.where({
      workspaceId,
      id,
    }).updateAndCount({
      state: next.state,
      lastMessageAt: lastAt,
      ownerReadAt: current.lastVisitorMessageAt,
      ...(next.state === "closed" && { closedAt: lastAt }),
    });
    const conversation = await findSummary(tx.orm, workspaceId, id);
    if (!conversation) throw new Error("Conversation disappeared.");
    return { ok: true, value: { conversation, messages: saved } };
  });
}

/** Sends the owner's reply. In `ai` or `waiting` that also takes over (Flow C). */
export function replyToConversation({
  workspaceId,
  id,
  member,
  body,
}: {
  workspaceId: string;
  id: string;
  member: ActingMember;
  body: string;
}): Promise<ConversationResult<ConversationChange>> {
  return changeConversation({ workspaceId, id }, (state) => {
    if (state === "closed") return null;
    const by = signedBy(member);
    const reply = { author: "member", body, ...by } as const;
    return {
      state: "human",
      messages:
        state === "human"
          ? [reply]
          : [{ author: "system", event: "taken_over", ...by }, reply],
    };
  });
}

/** Takes over, hands back to the agent or closes, with a notice in the thread. */
export function moveConversation({
  workspaceId,
  id,
  member,
  to,
}: {
  workspaceId: string;
  id: string;
  member: ActingMember;
  to: OwnerTransition;
}): Promise<ConversationResult<ConversationChange>> {
  return changeConversation({ workspaceId, id }, (state) => {
    const from: readonly ConversationState[] = OWNER_TRANSITIONS[to];
    if (!from.includes(state)) return null;
    return {
      state: to,
      messages: [
        { author: "system", event: EVENT_FOR[to], ...signedBy(member) },
      ],
    };
  });
}

const AGENT_OFF: NewMessage = {
  author: "system",
  event: "handed_off",
  handoffReason: "agent_off",
};

/**
 * Saves a visitor's message, opening a conversation (greeting first, PRD W-4)
 * when they have none open. The agent is on only when the knowledge base has
 * a ready source. There is no knowledge base yet, so it is always off: a
 * message that the agent would answer goes to the owner as `agent_off`.
 */
export async function addVisitorMessage(input: {
  workspaceId: string;
  visitorId: string;
  body: string;
}): Promise<ConversationChange> {
  try {
    return await saveVisitorMessage(input);
  } catch (error) {
    // Their first two messages raced to open a conversation. The other one
    // won, so this message now joins it.
    if (!isUniqueViolation(error)) throw error;
    return saveVisitorMessage(input);
  }
}

function saveVisitorMessage({
  workspaceId,
  visitorId,
  body,
}: {
  workspaceId: string;
  visitorId: string;
  body: string;
}): Promise<ConversationChange> {
  return getDb().transaction(async (tx) => {
    const { Conversation, Visitor, Workspace } = tx.orm.public;
    const visitor = await Visitor.where({ id: visitorId, workspaceId })
      .select("id")
      .updateFirst({ lastSeenAt: new Date() });
    if (!visitor) throw new Error("Visitor not found in this workspace.");

    const open = await Conversation.where({ workspaceId, visitorId })
      .where((c) => c.state.neq("closed"))
      .forUpdate()
      .first();
    const messages: NewMessage[] = [{ author: "visitor", body }];
    if (!open || open.state === "ai") messages.push(AGENT_OFF);

    let current = open;
    if (!current) {
      const { greeting } = await Workspace.select("greeting")
        .where({ id: workspaceId })
        .firstOrThrow();
      messages.unshift({
        author: "system",
        event: "greeting",
        body: greeting ?? DEFAULT_GREETING,
      });
      current = await Conversation.create({
        workspaceId,
        visitorId,
        state: "waiting",
        handoffReason: "agent_off",
        lastMessageAt: new Date(),
      });
    }

    const { saved, lastAt } = await addMessages(
      tx,
      current,
      messages,
      nextTime(current.lastMessageAt),
    );
    const fromVisitor = saved.find((message) => message.author === "visitor");
    await Conversation.where({ workspaceId, id: current.id }).updateAndCount({
      lastMessageAt: lastAt,
      lastVisitorMessageAt: fromVisitor?.createdAt ?? lastAt,
      ...(current.state === "ai" && {
        state: "waiting" as const,
        handoffReason: "agent_off" as const,
      }),
    });
    const conversation = await findSummary(tx.orm, workspaceId, current.id);
    if (!conversation) throw new Error("Conversation disappeared.");
    return { conversation, messages: saved };
  });
}

/** How much history the widget loads. */
const VISITOR_THREAD_LIMIT = 200;

/** Everything one visitor sees: their latest conversation and all messages. */
export async function getVisitorThread({
  workspaceId,
  visitorId,
}: {
  workspaceId: string;
  visitorId: string;
}): Promise<{
  conversation: { id: string; state: ConversationState } | null;
  messages: Message[];
}> {
  const { orm } = getDb();
  const [conversation, newest] = await Promise.all([
    orm.public.Conversation.select("id", "state")
      .where({ workspaceId, visitorId })
      .orderBy([(c) => c.createdAt.desc(), (c) => c.id.desc()])
      .first(),
    orm.public.Message.select(...MESSAGE_COLUMNS)
      .where({ workspaceId })
      .where((m) => m.conversation.some((c) => c.visitorId.eq(visitorId)))
      .orderBy([(m) => m.createdAt.desc(), (m) => m.id.desc()])
      .limit(VISITOR_THREAD_LIMIT)
      .all(),
  ]);
  return { conversation, messages: [...newest].reverse() };
}
