"use client";

import { cn } from "cn";
import { SearchIcon } from "lucide-react";
import { useState } from "react";
import {
  HANDOFF_REASONS,
  StateBadge,
  visitorName,
} from "@/components/inbox/conversation-state";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Conversation, ConversationState } from "./sample-conversations";

const FILTERS: { value: "open" | ConversationState; label: string }[] = [
  { value: "open", label: "All open" },
  { value: "waiting", label: "Waiting" },
  { value: "ai", label: "Agent" },
  { value: "human", label: "You" },
  { value: "closed", label: "Closed" },
];

function lastBody({ thread }: Conversation): string | undefined {
  return thread.findLast((item) => item.kind === "message")?.body;
}

function matches(conversation: Conversation, query: string): boolean {
  return [
    visitorName(conversation),
    ...conversation.thread.map((item) => item.body),
  ].some((text) => text.toLowerCase().includes(query));
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
}: {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [filter, setFilter] = useState<string>("open");
  const [search, setSearch] = useState("");

  const waiting = conversations.filter((c) => c.state === "waiting").length;
  const query = search.trim().toLowerCase();
  const visible = conversations
    .filter((item) =>
      filter === "open" ? item.state !== "closed" : item.state === filter,
    )
    .filter((item) => matches(item, query))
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
        <Badge variant="outline" className="ml-auto">
          Sample data
        </Badge>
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
            aria-label="Search visitors and messages"
            placeholder="Search visitors and messages"
            className="pl-8"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      <TabsContent value={filter} className="min-h-0 overflow-y-auto">
        {visible.length === 0 ? (
          <p className="text-muted-foreground p-8 text-center text-sm">
            No conversations found.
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
  conversation: Conversation;
  selected: boolean;
  onSelect: () => void;
}) {
  const { state, reason, age } = conversation;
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
        <span className="truncate font-semibold">
          {visitorName(conversation)}
        </span>
        {unread && (
          <span className="bg-primary size-2 shrink-0 rounded-full">
            <span className="sr-only">Unread</span>
          </span>
        )}
        <span className="text-muted-foreground ml-auto shrink-0 text-xs">
          {age}
        </span>
      </span>
      <span
        className={cn(
          "line-clamp-2 text-xs",
          unread ? "font-medium" : "text-muted-foreground",
        )}
      >
        {lastBody(conversation)}
      </span>
      <span className="flex w-full items-center gap-2">
        <StateBadge state={state} />
        {state === "waiting" && reason && (
          <span className="text-muted-foreground truncate text-xs">
            {HANDOFF_REASONS[reason]}
          </span>
        )}
      </span>
    </button>
  );
}
