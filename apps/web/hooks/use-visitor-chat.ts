import type { VisitorThread } from "@kivo/shared/conversation";
import { conversationEventSchema } from "@kivo/shared/realtime";
import { isDefinedError } from "@orpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PartySocket } from "partysocket";
import { useCallback, useEffect, useMemo, useState } from "react";
import { visitorClient, type VisitorStorage } from "@/lib/visitor/client";
import { playChime } from "@/lib/visitor/sound";
import { mergeThread } from "@/lib/visitor/thread";

/** A message the visitor sent that isn't saved yet. */
type PendingMessage = { id: string; body: string; failed: boolean };

/**
 * One visitor's chat: loads it, keeps it live and sends messages. Nothing is
 * created until `active`, so visitors who never open the widget leave no trace.
 */
export function useVisitorChat({
  workspaceId,
  host,
  page,
  storage,
  active,
}: {
  workspaceId: string;
  host: string;
  page: string | null;
  storage: VisitorStorage;
  active: boolean;
}) {
  const queryClient = useQueryClient();
  const client = useMemo(() => visitorClient(storage), [storage]);
  const queryKey = useMemo(
    () => ["visitor-thread", workspaceId],
    [workspaceId],
  );
  const [pending, setPending] = useState<PendingMessage[]>([]);

  const thread = useQuery({
    queryKey,
    enabled: active,
    staleTime: Infinity,
    queryFn: async (): Promise<VisitorThread> => {
      const { token, thread: loaded } = await client.widget.start({
        workspaceId,
        host,
        page,
        referrer: new URLSearchParams(location.search).get("referrer"),
        token: storage.get("token"),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? null,
        language: navigator.language || null,
      });
      storage.set("token", token);
      // Keep anything that arrived over the socket during this request.
      return mergeThread(queryClient.getQueryData(queryKey), loaded);
    },
  });

  const conversationId = thread.data?.conversation?.id;
  useEffect(() => {
    const realtimeHost = process.env.NEXT_PUBLIC_REALTIME_HOST;
    if (!conversationId || !realtimeHost) return;
    const socket = new PartySocket({
      host: realtimeHost,
      party: "conversation",
      room: conversationId,
      // Tokens last 60 seconds, so every (re)connect gets its own.
      query: async () => ({
        token: (await client.widget.getRealtimeToken())?.token,
      }),
    });
    socket.addEventListener("open", () => {
      // Load whatever was sent while disconnected.
      void queryClient.invalidateQueries({ queryKey });
    });
    socket.addEventListener("message", ({ data }) => {
      let json: unknown;
      try {
        json = JSON.parse(String(data));
      } catch {
        return;
      }
      const event = conversationEventSchema.safeParse(json);
      if (!event.success) return;
      queryClient.setQueryData<VisitorThread>(queryKey, (current) =>
        mergeThread(current, event.data),
      );
      const fromMember = event.data.messages.some(
        ({ author }) => author === "member",
      );
      if (fromMember && document.visibilityState === "hidden") playChime();
    });
    return () => socket.close();
  }, [client, conversationId, queryClient, queryKey]);

  const { mutate } = useMutation({
    // One at a time, so messages are saved in the order they were written.
    scope: { id: `visitor-send-${workspaceId}` },
    mutationFn: async ({ body }: { id: string; body: string }) => {
      const send = () => client.widget.sendMessage({ body, page });
      if (!storage.get("token")) {
        await queryClient.refetchQueries({ queryKey });
      }
      try {
        return await send();
      } catch (error) {
        if (!isDefinedError(error)) throw error;
        // The token is no longer valid. Start again, then try once more.
        await queryClient.refetchQueries({ queryKey });
        return send();
      }
    },
    onSuccess: (change, { id }) => {
      queryClient.setQueryData<VisitorThread>(queryKey, (current) =>
        mergeThread(current, change),
      );
      setPending((list) => list.filter((message) => message.id !== id));
    },
    onError: (_error, { id }) =>
      setPending((list) =>
        list.map((message) =>
          message.id === id ? { ...message, failed: true } : message,
        ),
      ),
  });

  const send = useCallback(
    (body: string) => {
      const id = crypto.randomUUID();
      setPending((list) => [...list, { id, body, failed: false }]);
      mutate({ id, body });
    },
    [mutate],
  );
  const retry = useCallback(
    ({ id, body }: PendingMessage) => {
      setPending((list) =>
        list.map((message) =>
          message.id === id ? { ...message, failed: false } : message,
        ),
      );
      mutate({ id, body });
    },
    [mutate],
  );

  return { thread, pending, send, retry };
}
