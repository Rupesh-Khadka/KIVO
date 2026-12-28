import { workspaceEventSchema } from "@kivo/shared/realtime";
import { useQueryClient } from "@tanstack/react-query";
import { PartySocket } from "partysocket";
import { useEffect } from "react";
import { applyChange } from "@/lib/inbox/cache";
import { client, orpc } from "@/lib/orpc/client";

/**
 * Keeps the inbox live: joins the workspace room and writes its events into
 * the query cache. Whatever was missed while disconnected is reloaded each
 * time the socket opens.
 */
export function useWorkspaceEvents(workspaceId: string | undefined): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    const host = process.env.NEXT_PUBLIC_REALTIME_HOST;
    if (!workspaceId || !host) return;

    const socket = new PartySocket({
      host,
      party: "workspace",
      room: workspaceId,
      // Tokens last 60 seconds, so every (re)connect gets its own.
      query: async () => ({ token: (await client.realtime.getToken()).token }),
    });
    socket.addEventListener("open", () => {
      void queryClient.invalidateQueries({
        queryKey: orpc.conversations.key(),
      });
    });
    socket.addEventListener("message", ({ data }) => {
      let json: unknown;
      try {
        json = JSON.parse(String(data));
      } catch {
        return;
      }
      const event = workspaceEventSchema.safeParse(json);
      if (event.success) applyChange(queryClient, event.data);
    });
    return () => socket.close();
  }, [queryClient, workspaceId]);
}
