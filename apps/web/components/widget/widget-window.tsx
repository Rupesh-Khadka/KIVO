import {
  ArrowRightIcon,
  BookOpenIcon,
  ChevronDownIcon,
  UserRoundIcon,
} from "lucide-react";
import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { generatedMemberAvatarUrl } from "@/lib/widget/member-avatar";
import { cn } from "@/lib/utils";
import type { WidgetAppearance, WidgetMessage } from "./types";
import { WidgetAvatar } from "./widget-avatar";

/** The greeting on its own, before the visitor has written (PRD W-4). */
export const greetingMessage = (greeting: string): WidgetMessage => ({
  id: "greeting",
  author: "system",
  event: "greeting",
  body: greeting,
});

/**
 * The widget's chat window, on the customer's site and in the settings
 * preview. Reads the accent from `widgetThemeStyle` on an ancestor.
 */
export function WidgetWindow({
  appearance,
  status,
  messages,
  composer,
  onClose,
  onRetry,
  className,
  style,
}: {
  appearance: WidgetAppearance;
  /** The line under the agent's name. */
  status: string;
  messages: readonly WidgetMessage[];
  composer: ReactNode;
  /** Left out in the preview, where nothing can be clicked. */
  onClose?: () => void;
  onRetry?: (id: string) => void;
  className?: string;
  style?: CSSProperties;
}) {
  const { agentName, agentAvatarUrl, agentOn, suggestedQuestions } = appearance;
  const isNew = !messages.some(({ author }) => author === "visitor");
  const scrollRef = useRef<HTMLDivElement>(null);
  const newest = messages.at(-1)?.id;

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [newest]);

  return (
    <section
      aria-label={`Chat with ${agentName}`}
      className={cn(
        "bg-background text-foreground flex flex-col overflow-hidden",
        className,
      )}
      style={style}
    >
      <header className="flex shrink-0 items-center gap-3 bg-(--widget-accent) px-4 py-3.5 text-(--widget-accent-foreground)">
        <WidgetAvatar
          name={agentName}
          src={agentAvatarUrl}
          className="size-10 ring-2 ring-(--widget-accent-foreground)/25"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-lg leading-tight font-semibold tracking-[-0.03em]">
            {agentName}
          </p>
          <p className="truncate text-xs leading-tight opacity-85">{status}</p>
        </div>
        {onClose ? (
          <button
            type="button"
            aria-label="Close chat"
            onClick={onClose}
            className="-mr-1 flex size-8 items-center justify-center rounded-md outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-current"
          >
            <ChevronDownIcon className="size-5" aria-hidden />
          </button>
        ) : (
          <span className="-mr-1 flex size-8 items-center justify-center">
            <ChevronDownIcon className="size-5" aria-hidden />
          </span>
        )}
      </header>

      <div
        ref={scrollRef}
        role="log"
        aria-label="Messages"
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-4 py-4 outline-none"
      >
        {isNew && agentOn && (
          <Badge variant="secondary" className="mx-auto">
            <BookOpenIcon aria-hidden />
            Answers only from your knowledge base
          </Badge>
        )}
        <ol className="flex flex-col gap-3">
          {messages.map((message, index) => (
            <li key={message.id}>
              <Entry
                message={message}
                previous={messages[index - 1]}
                appearance={appearance}
                onRetry={onRetry}
              />
            </li>
          ))}
        </ol>
        {isNew && agentOn && suggestedQuestions.length > 0 && (
          <SuggestedQuestions questions={suggestedQuestions} />
        )}
      </div>

      <div className="flex shrink-0 flex-col gap-2 border-t px-3 pt-2 pb-3">
        {agentOn && (
          <p className="text-muted-foreground mx-auto flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium">
            <UserRoundIcon className="size-3.5" aria-hidden />
            Talk to a human
          </p>
        )}
        {composer}
      </div>
    </section>
  );
}

/** Notices in the thread, worded for the visitor (PRD, Flow C). */
function noticeText({ event, senderName }: WidgetMessage): string {
  switch (event) {
    case "handed_off":
      return "You'll be connected to a person shortly. It can take a little while, so please hang on.";
    case "taken_over":
      return `${senderName ?? "A person"} joined the chat.`;
    case "handed_back":
      return "You're now chatting with the AI agent.";
    case "closed":
      return "This conversation has ended. Send a message to start a new one.";
    default:
      return "";
  }
}

/** Who a message is from, so a run of them shows the sender once. */
const senderOf = ({ author, event, senderName }: WidgetMessage) =>
  event === "greeting" ? "agent" : author + (senderName ?? "");

function Entry({
  message,
  previous,
  appearance,
  onRetry,
}: {
  message: WidgetMessage;
  previous: WidgetMessage | undefined;
  appearance: WidgetAppearance;
  onRetry?: (id: string) => void;
}) {
  if (message.author === "visitor") {
    return <VisitorMessage message={message} onRetry={onRetry} />;
  }
  if (message.author === "system" && message.event !== "greeting") {
    return (
      <p className="text-muted-foreground mx-auto max-w-[85%] py-1 text-center text-xs text-pretty">
        {noticeText(message)}
      </p>
    );
  }
  const showSender = !previous || senderOf(previous) !== senderOf(message);
  if (message.author === "member") {
    const name = message.senderName ?? "Support";
    return (
      <TeamMessage
        name={name}
        avatarUrl={message.senderImage ?? generatedMemberAvatarUrl(name)}
        body={message.body}
        showSender={showSender}
      />
    );
  }
  return (
    <TeamMessage
      name={appearance.agentName}
      avatarUrl={appearance.agentAvatarUrl}
      body={message.body}
      showSender={showSender}
    />
  );
}

function TeamMessage({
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

function VisitorMessage({
  message: { id, body, delivery },
  onRetry,
}: {
  message: WidgetMessage;
  onRetry?: (id: string) => void;
}) {
  return (
    <div className="flex flex-col items-end gap-1 pl-12">
      <p
        className={cn(
          "max-w-full rounded-xl rounded-br-sm bg-(--widget-accent) px-3.5 py-2 text-sm/relaxed break-words whitespace-pre-wrap text-(--widget-accent-foreground)",
          delivery && "opacity-60",
        )}
      >
        {body}
      </p>
      {delivery === "failed" && (
        <p className="text-destructive text-xs">
          Not sent.{" "}
          <button
            type="button"
            className="font-medium underline underline-offset-2"
            onClick={() => onRetry?.(id)}
          >
            Try again
          </button>
        </p>
      )}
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
