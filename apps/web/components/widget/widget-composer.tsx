import { MESSAGE_MAX_LENGTH } from "@kivo/shared/conversation";
import { ArrowUpIcon } from "lucide-react";
import { type FormEvent, type KeyboardEvent, type Ref, useState } from "react";
import { Textarea } from "@/components/ui/textarea";

/** The visitor's message box. Enter sends, Shift+Enter starts a new line. */
export function WidgetComposer({
  inputRef,
  onSend,
}: {
  inputRef?: Ref<HTMLTextAreaElement>;
  onSend?: (body: string) => void;
}) {
  const [draft, setDraft] = useState("");
  const body = draft.trim();

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!body) return;
    onSend?.(body);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent) {
    // `isComposing`: Enter is picking a word in a Japanese or Chinese keyboard.
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    event.preventDefault();
    submit();
  }

  return (
    <form
      onSubmit={submit}
      className="bg-background dark:bg-input/30 flex items-end gap-2 rounded-xl border py-1 pr-1 pl-1 transition-colors focus-within:border-(--widget-accent)"
    >
      {/* 16px on touch screens, or iPhones zoom in on focus. */}
      <Textarea
        ref={inputRef}
        rows={1}
        aria-label="Write a message"
        placeholder="Write a message…"
        maxLength={MESSAGE_MAX_LENGTH}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        className="max-h-32 min-h-8 resize-none border-0 bg-transparent px-2.5 py-1.5 text-sm focus-visible:ring-0 dark:bg-transparent pointer-coarse:text-base"
      />
      <button
        type="submit"
        aria-label="Send"
        disabled={!body}
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--widget-accent) text-(--widget-accent-foreground) transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-(--widget-accent) focus-visible:ring-offset-2 disabled:opacity-40"
      >
        <ArrowUpIcon className="size-4" aria-hidden />
      </button>
    </form>
  );
}
