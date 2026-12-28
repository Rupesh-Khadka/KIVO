"use client";

import type {
  ConversationState,
  ConversationSummary,
} from "@kivo/shared/conversation";
import { cn } from "cn";
import { SearchIcon } from "lucide-react";
import { useState } from "react";
import {
  HANDOFF_REASONS,
  StateBadge,
} from "@/components/inbox/conversation-state";
import { LoadError } from "@/components/app/load-error";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNow } from "@/hooks/use-now";
import { visitorName } from "@/lib/inbox/visitor";
import { shortAge } from "@/lib/relative-time";

const FILTERS: { value: "open" | ConversationState; label: string }[] = [
  { value: "open", label: "All open" },
  { value: "waiting", label: "Waiting" },
  { value: "ai", label: "Agent" },
  { value: "human", label: "You" },
  { value: "closed", label: "Closed" },
];

export function ConversationList({
  conversations,
  waiting,
  search,
  failed,
  selectedId,
  onSearchChange,
  onRetry,
  onSelect,
}: {
  /** Undefined until loaded. Already narrowed by `search`. */
  conversations: ConversationSummary[] | undefined;
  /** How many conversations wait for the owner, whatever the search. */
  waiting: number;
  search: string;
  failed: boolean;
  selectedId: string | null;
  onSearchChange: (search: string) => void;
  onRetry: () => void;
  onSelect: (id: string) => void;
}) {
  const [filter, setFilter] = useState<string>("open");
  const visible = conversations
    ?.filter((item) =>
      filter === "open" ? item.state !== "closed" : item.state === filter,
    )
    // Waiting conversations first; the sort is stable, so the rest keep order.
    .sort(
      (a, b) => Number(b.state === "waiting") - Number(a.state === "waiting"),
    );

  return (
    <Tabs
      value={filter}
      onValueChange={(value: string) => setFilter(value)}
      className="h-full min-h-0 gap-0"
    >
      <div className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <h2 className="font-semibold">Inbox</h2>
        {waiting > 0 && (
          <span className="text-muted-foreground text-sm">
            {waiting} waiting
          </span>
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-3 border-b p-3">
        <TabsList className="w-full" aria-label="Filter by state">
          {FILTERS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value} className="text-xs">
              {label}
              {value === "waiting" && waiting > 0 && <span>{waiting}</span>}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="relative">
          <SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            type="search"
            aria-label="Search cities and messages"
            placeholder="Search cities and messages"
            className="pl-8"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </div>

      <TabsContent value={filter} className="min-h-0 overflow-y-auto">
        {!visible ? (
          failed && <LoadError what="your conversations" onRetry={onRetry} />
        ) : visible.length === 0 ? (
          <p className="text-muted-foreground p-8 text-center text-sm">
            {search.trim() || filter !== "open"
              ? "No conversations found."
              : "No conversations yet. They show up here when a visitor writes to you."}
          </p>
        ) : (
          <ul className="flex flex-col gap-2 p-3">
            {visible.map((item) => (
              <li key={item.id}>
                <ConversationItem
                  conversation={item}
                  selected={item.id === selectedId}
                  onSelect={() => onSelect(item.id)}
                />
              </li>
            ))}
          </ul>
        )}
      </TabsContent>
    </Tabs>
  );
}

function ConversationItem({
  conversation,
  selected,
  onSelect,
}: {
  conversation: ConversationSummary;
  selected: boolean;
  onSelect: () => void;
}) {
  const now = useNow();
  const { state, handoffReason, visitor } = conversation;
  const unread = conversation.unread && !selected;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? "true" : undefined}
      className={cn(
        "hover:bg-muted/50 focus-visible:ring-ring/50 flex w-full flex-col gap-1.5 rounded-lg border p-3 text-left text-sm transition-colors outline-none focus-visible:ring-3",
        selected && "border-ring/60 bg-accent hover:bg-accent",
      )}
    >
      <span className="flex w-full items-center gap-2">
        <span className="truncate font-semibold">{visitorName(visitor)}</span>
        {unread && (
          <span className="bg-primary size-2 shrink-0 rounded-full">
            <span className="sr-only">Unread</span>
          </span>
        )}
        <span className="text-muted-foreground ml-auto shrink-0 text-xs">
          {shortAge(conversation.lastMessageAt, now)}
        </span>
      </span>
      <span
        className={cn(
          "line-clamp-2 text-xs",
          unread ? "font-medium" : "text-muted-foreground",
        )}
      >
        {conversation.preview}
      </span>
      <span className="flex w-full items-center gap-2">
        <StateBadge state={state} />
        {state === "waiting" && handoffReason && (
          <span className="text-muted-foreground truncate text-xs">
            {HANDOFF_REASONS[handoffReason]}
          </span>
        )}
      </span>
    </button>
  );
}
