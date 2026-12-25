import {
  ArrowRightIcon,
  ArrowUpIcon,
  BookOpenIcon,
  ChevronDownIcon,
  UserRoundIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { WidgetAppearance, WidgetMessage } from "./types";
import { WidgetAvatar } from "./widget-avatar";

/**
 * The widget's chat window, as shown in the settings preview: the thread
 * scrolls, but no control takes focus or clicks. Reads the accent from
 * `widgetThemeStyle` on an ancestor.
 */
export function WidgetWindow({
  appearance,
  messages,
  className,
}: {
  appearance: WidgetAppearance;
  messages: readonly WidgetMessage[];
  className?: string;
}) {
  const { agentName, agentAvatarUrl, greeting, suggestedQuestions } =
    appearance;
  const showSuggestions = !messages.some(({ author }) => author === "visitor");
  const thread: readonly WidgetMessage[] = [
    { id: "greeting", author: "agent", body: greeting },
    ...messages,
  ];

  return (
    <section
      aria-label={`Chat with ${agentName}`}
      className={cn(
        "bg-background text-foreground ring-foreground/10 flex flex-col overflow-hidden rounded-xl shadow-2xl ring-1 shadow-black/15 dark:shadow-black/50",
        className,
      )}
    >
      <header
        inert
        className="flex shrink-0 items-center gap-3 bg-(--widget-accent) px-4 py-3.5 text-(--widget-accent-foreground)"
      >
        <WidgetAvatar
          name={agentName}
          src={agentAvatarUrl}
          className="size-10 ring-2 ring-(--widget-accent-foreground)/25"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-lg leading-tight font-semibold tracking-[-0.03em]">
            {agentName}
          </p>
          <p className="flex items-center gap-1.5 truncate text-xs leading-tight opacity-85">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-current"
            />
            Replies right away
          </p>
        </div>
        <span className="-mr-1 flex size-8 items-center justify-center">
          <ChevronDownIcon className="size-5" aria-hidden />
        </span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4">
        {showSuggestions && (
          <Badge variant="secondary" className="mx-auto">
            <BookOpenIcon aria-hidden />
            Answers only from your knowledge base
          </Badge>
        )}
        <ol aria-label="Messages" className="flex flex-col gap-3">
          {thread.map((message, index) => (
            <li key={message.id}>
              {message.author === "visitor" ? (
                <VisitorMessage body={message.body} />
              ) : (
                <AgentMessage
                  name={agentName}
                  avatarUrl={agentAvatarUrl}
                  body={message.body}
                  showSender={thread[index - 1]?.author !== "agent"}
                />
              )}
            </li>
          ))}
        </ol>
        {showSuggestions && (
          <SuggestedQuestions questions={suggestedQuestions} />
        )}
      </div>

      <div
        inert
        className="flex shrink-0 flex-col gap-2 border-t px-3 pt-2 pb-3"
      >
        <p className="text-muted-foreground mx-auto flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium">
          <UserRoundIcon className="size-3.5" aria-hidden />
          Talk to a human
        </p>
        <div className="bg-background dark:bg-input/30 flex items-center gap-2 rounded-xl border py-1 pr-1 pl-3.5">
          <span className="text-muted-foreground min-w-0 flex-1 text-sm">
            Write a message…
          </span>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--widget-accent) text-(--widget-accent-foreground) opacity-40">
            <ArrowUpIcon className="size-4" aria-hidden />
          </span>
        </div>
      </div>
    </section>
  );
}

function AgentMessage({
  name,
  avatarUrl,
  body,
  showSender,
}: {
  name: string;
  avatarUrl: string;
  body: string;
  showSender: boolean;
}) {
  return (
    <div className="flex items-end gap-2 pr-8">
      {showSender ? (
        <WidgetAvatar name={name} src={avatarUrl} />
      ) : (
        <span className="w-7 shrink-0" aria-hidden />
      )}
      <div className="flex min-w-0 flex-col gap-1">
        {showSender && (
          <p className="text-muted-foreground px-1 text-xs">{name}</p>
        )}
        <p className="bg-muted text-foreground rounded-xl rounded-bl-sm px-3.5 py-2 text-sm/relaxed break-words whitespace-pre-wrap">
          {body}
        </p>
      </div>
    </div>
  );
}

function VisitorMessage({ body }: { body: string }) {
  return (
    <div className="flex justify-end pl-12">
      <p className="rounded-xl rounded-br-sm bg-(--widget-accent) px-3.5 py-2 text-sm/relaxed break-words whitespace-pre-wrap text-(--widget-accent-foreground)">
        {body}
      </p>
    </div>
  );
}

function SuggestedQuestions({ questions }: { questions: readonly string[] }) {
  return (
    <div className="pl-9">
      <ul
        aria-label="Suggested questions"
        className="ring-foreground/10 w-full overflow-hidden rounded-xl ring-1"
      >
        {questions.map((question) => (
          <li
            key={question}
            className="flex items-center gap-3 border-b px-3.5 py-2.5 text-[13px] leading-snug last:border-b-0"
          >
            <span className="min-w-0 flex-1">{question}</span>
            <ArrowRightIcon
              className="size-3.5 shrink-0 text-(--widget-accent)"
              aria-hidden
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
