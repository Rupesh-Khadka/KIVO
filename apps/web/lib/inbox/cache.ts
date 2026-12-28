import type { ConversationChange } from "@kivo/shared/conversation";
import type { QueryClient } from "@tanstack/react-query";
import { orpc } from "@/lib/orpc/client";

/** The inbox list, optionally narrowed by a search. */
export const listQuery = (search = "") =>
  orpc.conversations.list.queryOptions({ input: { search } });

export const threadQuery = (id: string) =>
  orpc.conversations.get.queryOptions({ input: { id } });

/**
 * Writes a saved change into the cached list and thread. It arrives twice in
 * the tab that made it (as the response and over the socket) and possibly out
 * of order, so messages merge by id and an older summary is ignored.
 */
export function applyChange(
  queryClient: QueryClient,
  { conversation, messages }: ConversationChange,
): void {
  const isStale = (current?: { lastMessageAt: Date }) =>
    current !== undefined && current.lastMessageAt > conversation.lastMessageAt;

  queryClient.setQueryData(listQuery().queryKey, (list) => {
    if (!list) return list;
    if (isStale(list.find((item) => item.id === conversation.id))) return list;
    return [
      conversation,
      ...list.filter((item) => item.id !== conversation.id),
    ].sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());
  });

  queryClient.setQueryData(threadQuery(conversation.id).queryKey, (thread) => {
    if (!thread) return thread;
    const known = new Set(thread.messages.map((message) => message.id));
    const added = messages.filter((message) => !known.has(message.id));
    return {
      conversation: isStale(thread.conversation)
        ? thread.conversation
        : conversation,
      messages: added.length
        ? [...thread.messages, ...added].sort(
            (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
          )
        : thread.messages,
    };
  });
}
