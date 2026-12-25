"use client";

import { SendHorizontalIcon } from "lucide-react";
import {
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const MESSAGE_MAX_LENGTH = 4000;

const noSubscription = () => () => {};
const isApple = () => /Mac|iPhone|iPad/.test(navigator.platform);

export function ReplyComposer({
  draft,
  onDraftChange,
  onReply,
  takesOver,
}: {
  draft: string;
  onDraftChange: (value: string) => void;
  onReply: (body: string) => void;
  takesOver: boolean;
}) {
  const apple = useSyncExternalStore(noSubscription, isApple, () => true);
  const body = draft.trim();

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (body) onReply(body);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    submit();
  }

  return (
    <form onSubmit={submit} className="shrink-0 border-t p-4">
      <div className="border-input bg-card focus-within:border-ring focus-within:ring-ring/50 rounded-xl border transition-colors focus-within:ring-3">
        <Textarea
          aria-label="Reply to the visitor"
          placeholder="Reply to the visitor…"
          className="max-h-48 min-h-20 resize-none border-0 bg-transparent px-3 py-2.5 focus-visible:ring-0 dark:bg-transparent"
          maxLength={MESSAGE_MAX_LENGTH}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
        <div className="flex items-center gap-3 p-2 pl-3">
          <p className="text-muted-foreground text-xs">
            {takesOver && "Sending a reply takes over this conversation."}
          </p>
          <kbd className="text-muted-foreground ml-auto shrink-0 font-sans text-xs max-sm:hidden">
            {apple ? "⌘" : "Ctrl"} Enter
          </kbd>
          <Button type="submit" disabled={!body} className="max-sm:ml-auto">
            Send
            <SendHorizontalIcon data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </form>
  );
}
