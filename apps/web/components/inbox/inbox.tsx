"use client";

import { ORPCError } from "@orpc/client";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConversationDetails } from "@/components/inbox/conversation-details";
import { ConversationList } from "@/components/inbox/conversation-list";
import { ConversationView } from "@/components/inbox/conversation-view";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useDebounced } from "@/hooks/use-debounced";
import { useMediaQuery } from "@/hooks/use-media-query";
import { usePageVisible } from "@/hooks/use-page-visible";
import { useWorkspaceEvents } from "@/hooks/use-workspace-events";
import { applyChange, listQuery, threadQuery } from "@/lib/inbox/cache";
import { orpc } from "@/lib/orpc/client";

const SEARCH_DELAY_MS = 300;

/**
 * Conversation list, thread and details. All three sit side by side on wide
 * screens; details become a sheet below 1280px, and the list and thread show
 * one at a time below 1024px. The open conversation is in the URL (`?c=`), so
 * reload and the back button work. New messages arrive over the socket.
 */
export function Inbox() {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [panelOpen, setPanelOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sideBySide = useMediaQuery("(min-width: 1024px)", true);
  const wide = useMediaQuery("(min-width: 1280px)", true);

  const queryClient = useQueryClient();
  const { data: me } = useQuery(orpc.me.get.queryOptions());
  useWorkspaceEvents(me?.workspace.id);

  const all = useQuery(listQuery());
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim(), SEARCH_DELAY_MS);
  const found = useQuery({
    ...listQuery(term),
    enabled: term !== "",
    placeholderData: keepPreviousData,
  });
  // Live changes go into the full list, so read matches from there if possible.
  const byId = new Map(all.data?.map((item) => [item.id, item]));
  const results = term ? found : all;
  const conversations = results.data?.map((item) => byId.get(item.id) ?? item);

  const openId = useSearchParams().get("c");
  const thread = useQuery({
    ...threadQuery(openId ?? ""),
    enabled: openId !== null,
  });
  const selected =
    (openId && byId.get(openId)) || thread.data?.conversation || null;
  // A bad or old link in the address bar.
  const missing =
    openId !== null &&
    thread.error instanceof ORPCError &&
    ["CONVERSATION_NOT_FOUND", "BAD_REQUEST"].includes(thread.error.code);

  function onError(error: Error) {
    toast.error(
      error instanceof ORPCError && error.code === "INVALID_STATE"
        ? "This conversation has already changed. Here's its latest state."
        : "That didn't go through. Try again.",
    );
    void queryClient.invalidateQueries({ queryKey: orpc.conversations.key() });
  }
  const reply = useMutation(
    orpc.conversations.reply.mutationOptions({
      onSuccess: (change, { id }) => {
        applyChange(queryClient, change);
        setDrafts((current) => ({ ...current, [id]: "" }));
      },
      onError,
    }),
  );
  const move = useMutation(
    orpc.conversations.move.mutationOptions({
      onSuccess: (change) => applyChange(queryClient, change),
      onError,
    }),
  );
  const { mutate: markRead } = useMutation(
    orpc.conversations.markRead.mutationOptions({
      onSuccess: (conversation) =>
        applyChange(queryClient, { conversation, messages: [] }),
    }),
  );

  // Reading a conversation needs its messages on screen in the visible tab.
  const visible = usePageVisible();
  const readId =
    visible && selected?.unread && thread.data ? selected.id : null;
  const readUpTo = selected?.lastMessageAt.getTime();
  useEffect(() => {
    if (readId) markRead({ id: readId });
  }, [readId, readUpTo, markRead]);

  function open(id: string) {
    if (id === openId) return;
    window.history.pushState(null, "", `?c=${encodeURIComponent(id)}`);
  }

  const list = (
    <ConversationList
      conversations={conversations}
      waiting={all.data?.filter((item) => item.state === "waiting").length ?? 0}
      search={search}
      failed={results.isError}
      onSearchChange={setSearch}
      onRetry={() => results.refetch()}
      selectedId={openId}
      onSelect={open}
    />
  );
  const view = selected && (
    <ConversationView
      conversation={selected}
      messages={thread.data?.messages}
      failed={thread.isError}
      busy={reply.isPending || move.isPending}
      draft={drafts[selected.id] ?? ""}
      detailsOpen={wide ? panelOpen : sheetOpen}
      onDraftChange={(value) =>
        setDrafts((all) => ({ ...all, [selected.id]: value }))
      }
      onReply={(body) => reply.mutate({ id: selected.id, body })}
      onMove={(to) => move.mutate({ id: selected.id, to })}
      onRetry={() => thread.refetch()}
      onToggleDetails={() =>
        wide ? setPanelOpen((value) => !value) : setSheetOpen(true)
      }
      onBack={
        sideBySide
          ? undefined
          : () => window.history.pushState(null, "", window.location.pathname)
      }
    />
  );

  return (
    <div className="min-h-0 flex-1">
      {sideBySide ? (
        <ResizablePanelGroup>
          <ResizablePanel
            id="list"
            defaultSize="360px"
            minSize="320px"
            maxSize="45%"
          >
            {list}
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel id="thread" minSize="360px">
            {view ?? (
              <p className="text-muted-foreground flex h-full items-center justify-center p-8 text-sm">
                {missing
                  ? "This conversation doesn't exist."
                  : "Select a conversation to read it."}
              </p>
            )}
          </ResizablePanel>
          {wide && panelOpen && selected && (
            <>
              <ResizableHandle />
              <ResizablePanel
                id="details"
                defaultSize="300px"
                minSize="240px"
                maxSize="35%"
              >
                <aside
                  aria-label="Details"
                  className="flex h-full min-h-0 flex-col"
                >
                  <h2 className="flex h-14 shrink-0 items-center border-b px-4 text-sm font-semibold">
                    Details
                  </h2>
                  <ConversationDetails conversation={selected} />
                </aside>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      ) : (
        (view ?? list)
      )}

      {/* Details section */}
      {selected && (
        <Sheet open={!wide && sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent className="gap-0">
            <SheetHeader className="border-b">
              <SheetTitle>Details</SheetTitle>
            </SheetHeader>
            <ConversationDetails conversation={selected} />
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
