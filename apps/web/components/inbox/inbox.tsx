"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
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
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  SAMPLE_CONVERSATIONS,
  type Conversation,
  type ConversationState,
  type ThreadItem,
} from "./sample-conversations";

const STATE_EVENTS: Partial<Record<ConversationState, string>> = {
  human: "You took over",
  ai: "Handed to the agent",
  closed: "Conversation closed",
};

/** What changes when a conversation moves to `state`, with its notice. */
function moveTo(
  conversation: Conversation,
  state: ConversationState,
): Pick<Conversation, "state" | "thread"> {
  const { thread } = conversation;
  const body = STATE_EVENTS[state];
  if (conversation.state === state || !body) return { state, thread };
  const event: ThreadItem = {
    id: crypto.randomUUID(),
    kind: "event",
    body,
    time: "Just now",
  };
  return { state, thread: [...thread, event] };
}

/**
 * Conversation list, thread and details. All three sit side by side on wide
 * screens; details become a sheet below 1280px, and the list and thread show
 * one at a time below 1024px. The open conversation is in the URL (`?c=`), so
 * reload and the back button work. Works on sample data held in state.
 */
export function Inbox() {
  const [conversations, setConversations] = useState(SAMPLE_CONVERSATIONS);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [panelOpen, setPanelOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sideBySide = useMediaQuery("(min-width: 1024px)", true);
  const wide = useMediaQuery("(min-width: 1280px)", true);

  const openId = useSearchParams().get("c");
  const selected = conversations.find((item) => item.id === openId);

  function update(
    id: string,
    change: (conversation: Conversation) => Partial<Conversation>,
  ) {
    setConversations((all) =>
      all.map((item) => (item.id === id ? { ...item, ...change(item) } : item)),
    );
  }

  function open(id: string) {
    if (id === openId) return;
    window.history.pushState(null, "", `?c=${encodeURIComponent(id)}`);
    update(id, () => ({ unread: false }));
  }

  function reply(id: string, body: string) {
    update(id, (item) => {
      // Sending a reply is taking over (PRD, Flow C).
      const { state, thread } = moveTo(item, "human");
      const message: ThreadItem = {
        id: crypto.randomUUID(),
        kind: "message",
        from: "owner",
        body,
        time: "Just now",
      };
      return {
        state,
        thread: [...thread, message],
        age: "now",
        lastMessage: "Just now",
      };
    });
    setDrafts((all) => ({ ...all, [id]: "" }));
  }

  const list = (
    <ConversationList
      conversations={conversations}
      selectedId={openId}
      onSelect={open}
    />
  );
  const view = selected && (
    <ConversationView
      conversation={selected}
      draft={drafts[selected.id] ?? ""}
      detailsOpen={wide ? panelOpen : sheetOpen}
      onDraftChange={(value) =>
        setDrafts((all) => ({ ...all, [selected.id]: value }))
      }
      onReply={(body) => reply(selected.id, body)}
      onStateChange={(state) =>
        update(selected.id, (item) => moveTo(item, state))
      }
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
                Select a conversation to read it.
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
