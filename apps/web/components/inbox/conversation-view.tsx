"use client";

import type {
  ConversationSummary,
  HandoffReason,
  Message,
  OwnerTransition,
  SystemEvent,
} from "@kivo/shared/conversation";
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
import { LoadError } from "@/components/app/load-error";
import { StateBadge } from "@/components/inbox/conversation-state";
import { ReplyComposer } from "@/components/inbox/reply-composer";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNow } from "@/hooks/use-now";
import {
  visitorLocalTime,
  visitorLocation,
  visitorName,
} from "@/lib/inbox/visitor";
import { timeAgo } from "@/lib/relative-time";

export function ConversationView({
  conversation,
  messages,
  failed,
  busy,
  draft,
  detailsOpen,
  onDraftChange,
  onReply,
  onMove,
  onRetry,
  onToggleDetails,
  onBack,
}: {
  conversation: ConversationSummary;
  /** Undefined until loaded. */
  messages: Message[] | undefined;
  failed: boolean;
  /** A reply or move is being saved. */
  busy: boolean;
  draft: string;
  detailsOpen: boolean;
  onDraftChange: (value: string) => void;
  onReply: (body: string) => void;
  onMove: (to: OwnerTransition) => void;
  onRetry: () => void;
  onToggleDetails: () => void;
  /** Set when the list isn't visible beside the conversation. */
  onBack?: () => void;
}) {
  const { id, state, visitor } = conversation;
  const name = visitorName(visitor);
  const now = useNow();
  const localTime = visitorLocalTime(visitor, now);
  const about = [
    visitorLocation(visitor),
    localTime && `${localTime} local time`,
  ];
  const scrollRef = useRef<HTMLDivElement>(null);

  // Show the latest message when a conversation opens or the thread grows.
  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [id, messages?.length]);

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
            {about.filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex items-center gap-2 max-sm:w-full">
          {(state === "ai" || state === "waiting") && (
            <Button disabled={busy} onClick={() => onMove("human")}>
              <UserCheckIcon data-icon="inline-start" />
              Take over
            </Button>
          )}
          {state === "human" && (
            <Button disabled={busy} onClick={() => onMove("ai")}>
              <BotIcon data-icon="inline-start" />
              Hand to agent
            </Button>
          )}
          {state !== "closed" && (
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => onMove("closed")}
            >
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
        {messages ? (
          messages.map((message) => (
            <ThreadEntry
              key={message.id}
              message={message}
              visitorName={name}
            />
          ))
        ) : failed ? (
          <LoadError what="this conversation" onRetry={onRetry} />
        ) : (
          <>
            <Skeleton className="h-14 w-3/5 self-end" />
            <Skeleton className="h-14 w-3/5" />
          </>
        )}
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
          busy={busy}
          takesOver={state !== "human"}
        />
      )}
    </section>
  );
}

const EVENT_LABELS: Record<
  Exclude<SystemEvent, "greeting" | "handed_off">,
  string
> = {
  taken_over: "You took over",
  handed_back: "Handed to the agent",
  closed: "Conversation closed",
};

const HANDOFF_LABELS: Record<HandoffReason, string> = {
  low_confidence: "Handed to you: the agent wasn't sure of the answer",
  no_relevant_knowledge: "Handed to you: the knowledge base doesn't cover this",
  visitor_requested: "Handed to you: the visitor asked for a person",
  agent_off: "Handed to you: the agent is off",
};

function eventLabel({ event, handoffReason }: Message): string {
  if (event === "handed_off") {
    return handoffReason ? HANDOFF_LABELS[handoffReason] : "Handed to you";
  }
  return event && event !== "greeting" ? EVENT_LABELS[event] : "";
}

function ThreadEntry({
  message,
  visitorName,
}: {
  message: Message;
  visitorName: string;
}) {
  const now = useNow();
  const time = timeAgo(message.createdAt, now);

  if (message.event === "greeting") {
    return (
      <div className="flex max-w-[80%] flex-col items-end gap-1 self-end">
        <span className="text-muted-foreground text-xs">Greeting</span>
        <p className="rounded-2xl border border-dashed px-3.5 py-2 text-sm">
          {message.body}
        </p>
      </div>
    );
  }

  if (message.author === "system") {
    return (
      <div className="flex items-center gap-3 text-xs">
        <span aria-hidden="true" className="bg-border h-px flex-1" />
        <ArrowLeftRightIcon className="size-3.5 shrink-0" />
        <p>
          <span className="font-medium">{eventLabel(message)}</span>
          <span className="text-muted-foreground"> · {time}</span>
        </p>
        <span aria-hidden="true" className="bg-border h-px flex-1" />
      </div>
    );
  }

  const fromVisitor = message.author === "visitor";
  const sender = { visitor: visitorName, agent: "Agent", member: "You" };
  const SenderIcon = message.author === "agent" ? BotIcon : UserIcon;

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
          <span className="font-medium">{sender[message.author]}</span>{" "}
          <span className="text-muted-foreground">
            {time}
            {message.declined && " · Declined as off-topic"}
          </span>
        </p>
        <p
          className={cn(
            "max-w-full rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap",
            fromVisitor && "bg-accent text-foreground",
            message.author === "agent" && "bg-card border",
            message.author === "member" && "bg-primary text-primary-foreground",
          )}
        >
          {message.body}
        </p>
      </div>
    </div>
  );
}
