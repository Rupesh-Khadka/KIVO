import type { VisitorChange, VisitorThread } from "@kivo/shared/conversation";

/**
 * Adds messages to what the widget shows. They can arrive twice (response and
 * socket) and out of order, so they merge by id, and the state follows
 * whichever side knows the newest message.
 */
export function mergeThread(
  current: VisitorThread | undefined,
  incoming: VisitorThread | VisitorChange,
): VisitorThread {
  if (!current) return incoming;
  const known = new Set(current.messages.map(({ id }) => id));
  const messages = [
    ...current.messages,
    ...incoming.messages.filter(({ id }) => !known.has(id)),
  ].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const newest = messages.at(-1)?.id;
  const isCurrent = incoming.messages.some(({ id }) => id === newest);
  return {
    conversation: isCurrent ? incoming.conversation : current.conversation,
    messages,
  };
}
