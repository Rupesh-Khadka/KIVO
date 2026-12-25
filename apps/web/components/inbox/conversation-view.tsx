"use client";

import { cn } from "cn";
import {
  ArrowLeftIcon,
  ArrowLeftRightIcon,
  BotIcon,
  CircleCheckIcon,
  PanelRightIcon,
  UserCheckIcon,
  UserIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { StateBadge, visitorName } from "@/components/inbox/conversation-state";
import { ReplyComposer } from "@/components/inbox/reply-composer";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type {
  Conversation,
  ConversationState,
  ThreadItem,
} from "./sample-conversations";

export function ConversationView({
  conversation,
  draft,
  detailsOpen,
  onDraftChange,
  onReply,
  onStateChange,
  onToggleDetails,
  onBack,
}: {
  conversation: Conversation;
  draft: string;
  detailsOpen: boolean;
  onDraftChange: (value: string) => void;
  onReply: (body: string) => void;
  onStateChange: (state: ConversationState) => void;
  onToggleDetails: () => void;
  /** Set when the list isn't visible beside the conversation. */
  onBack?: () => void;
}) {
  const { id, state, thread, visitor } = conversation;
  const name = visitorName(conversation);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Show the latest message when a conversation opens or the thread grows.
  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [id, thread.length]);

  return (
    <section aria-label={name} className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-2 border-b px-4 py-2">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to conversations"
            onClick={onBack}
          >
            <ArrowLeftIcon />
          </Button>
        )}
        <div className="min-w-0 flex-1 basis-48">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-sm font-semibold">{name}</h2>
            <StateBadge state={state} />
          </div>
          <p className="text-muted-foreground truncate text-xs">
            {visitor.city}, {visitor.country} · {visitor.localTime} local time
          </p>
        </div>
        <div className="flex items-center gap-2 max-sm:w-full">
          {(state === "ai" || state === "waiting") && (
            <Button onClick={() => onStateChange("human")}>
              <UserCheckIcon data-icon="inline-start" />
              Take over
            </Button>
          )}
          {state === "human" && (
            <Button onClick={() => onStateChange("ai")}>
              <BotIcon data-icon="inline-start" />
              Hand to agent
            </Button>
          )}
          {state !== "closed" && (
            <Button variant="outline" onClick={() => onStateChange("closed")}>
              <CircleCheckIcon data-icon="inline-start" />
              Close
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Details"
            aria-expanded={detailsOpen}
            onClick={onToggleDetails}
            className="max-sm:ml-auto"
          >
            <PanelRightIcon />
          </Button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4"
      >
        {thread.map((item) => (
          <ThreadEntry key={item.id} item={item} visitorName={name} />
        ))}
      </div>

      {state === "closed" ? (
        <p className="text-muted-foreground border-t p-4 text-center text-sm">
          This conversation is closed.
        </p>
      ) : (
        <ReplyComposer
          draft={draft}
          onDraftChange={onDraftChange}
          onReply={onReply}
          takesOver={state !== "human"}
        />
      )}
    </section>
  );
}

function ThreadEntry({
  item,
  visitorName,
}: {
  item: ThreadItem;
  visitorName: string;
}) {
  if (item.kind === "greeting") {
    return (
      <div className="flex max-w-[80%] flex-col items-end gap-1 self-end">
        <span className="text-muted-foreground text-xs">Greeting</span>
        <p className="rounded-2xl border border-dashed px-3.5 py-2 text-sm">
          {item.body}
        </p>
      </div>
    );
  }

  if (item.kind === "event") {
    return (
      <div className="flex items-center gap-3 text-xs">
        <span aria-hidden="true" className="bg-border h-px flex-1" />
        <ArrowLeftRightIcon className="size-3.5 shrink-0" />
        <p>
          <span className="font-medium">{item.body}</span>
          <span className="text-muted-foreground"> · {item.time}</span>
        </p>
        <span aria-hidden="true" className="bg-border h-px flex-1" />
      </div>
    );
  }

  const fromVisitor = item.from === "visitor";
  const sender = { visitor: visitorName, agent: "Agent", owner: "You" };
  const SenderIcon = item.from === "agent" ? BotIcon : UserIcon;

  return (
    <div
      className={cn(
        "flex max-w-[85%] items-start gap-3",
        !fromVisitor && "flex-row-reverse self-end",
      )}
    >
      <Avatar className="mt-5">
        <AvatarFallback>
          <SenderIcon className="size-4" />
        </AvatarFallback>
      </Avatar>
      <div
        className={cn(
          "flex min-w-0 flex-col gap-1",
          fromVisitor ? "items-start" : "items-end",
        )}
      >
        <p className="text-xs">
          <span className="font-medium">{sender[item.from]}</span>{" "}
          <span className="text-muted-foreground">
            {item.time}
            {item.declined && " · Declined as off-topic"}
          </span>
        </p>
        <p
          className={cn(
            "max-w-full rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap",
            fromVisitor && "bg-accent text-foreground",
            item.from === "agent" && "bg-card border",
            item.from === "owner" && "bg-primary text-primary-foreground",
          )}
        >
          {item.body}
        </p>
      </div>
    </div>
  );
}
