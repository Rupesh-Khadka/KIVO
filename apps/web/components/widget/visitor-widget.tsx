"use client";

import type { ConversationState } from "@kivo/shared/conversation";
import type {
  EmbedToWidgetMessage,
  WidgetToEmbedMessage,
} from "@kivo/shared/widget";
import { ORPCError } from "@orpc/client";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useVisitorChat } from "@/hooks/use-visitor-chat";
import { visitorStorage } from "@/lib/visitor/client";
import type { WidgetAppearance, WidgetMessage } from "./types";
import { WidgetComposer } from "./widget-composer";
import { WIDGET_COLOR_HEX, widgetThemeStyle } from "./widget-theme";
import { greetingMessage, WidgetWindow } from "./widget-window";

const noSubscription = () => () => {};

/** Nothing secret goes out, and the page's address isn't known for sure. */
const tellEmbed = (message: WidgetToEmbedMessage) =>
  window.parent.postMessage(message, "*");

const STATUS: Record<ConversationState | "new", string> = {
  new: "Send us a message",
  ai: "Replies right away",
  waiting: "A person will join shortly",
  human: "You're chatting with a person",
  closed: "Send us a message",
};

/** The live widget inside the iframe. The embed script opens and closes it. */
export function VisitorWidget({
  workspaceId,
  host,
  appearance,
}: {
  workspaceId: string;
  host: string;
  appearance: WidgetAppearance;
}) {
  const { color, position, greeting } = appearance;
  const storage = useMemo(() => visitorStorage(workspaceId), [workspaceId]);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState<string | null>(null);
  // Start on the first open, or right away for a returning visitor, so
  // replies they missed show on the launcher.
  const [opened, setOpened] = useState(false);
  const returning = useSyncExternalStore(
    noSubscription,
    () => storage.get("token") !== null,
    () => false,
  );
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { thread, pending, send, retry } = useVisitorChat({
    workspaceId,
    host,
    page,
    storage,
    active: opened || returning,
  });

  useEffect(() => {
    function onMessage(event: MessageEvent<EmbedToWidgetMessage>) {
      if (event.source !== window.parent) return;
      if (event.data?.type === "kivo:open") {
        setPage(event.data.page);
        setOpened(true);
        setOpen(true);
        inputRef.current?.focus();
      } else if (event.data?.type === "kivo:closed") {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") tellEmbed({ type: "kivo:close" });
    }
    window.addEventListener("message", onMessage);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    tellEmbed({
      type: "kivo:ready",
      accent: WIDGET_COLOR_HEX[color],
      position,
    });
  }, [color, position]);

  // Replies that arrive while the widget is closed count as unread.
  const saved = thread.data?.messages;
  useEffect(() => {
    if (!saved) return;
    const newest = saved.at(-1)?.createdAt.getTime() ?? 0;
    if (open) storage.set("seen", String(newest));
    const seen = Number(storage.get("seen") ?? 0);
    const count = saved.filter(
      ({ author, createdAt }) =>
        (author === "member" || author === "agent") &&
        createdAt.getTime() > seen,
    ).length;
    tellEmbed({ type: "kivo:unread", count });
  }, [open, saved, storage]);

  const messages: WidgetMessage[] = [
    ...(saved?.length ? saved : [greetingMessage(greeting)]),
    ...pending.map(({ id, body, failed }) => ({
      id,
      author: "visitor" as const,
      body,
      delivery: failed ? ("failed" as const) : ("sending" as const),
    })),
  ];
  const refused =
    thread.error instanceof ORPCError &&
    thread.error.code === "DOMAIN_NOT_ALLOWED";

  return (
    <WidgetWindow
      appearance={appearance}
      status={STATUS[thread.data?.conversation?.state ?? "new"]}
      messages={messages}
      onClose={() => tellEmbed({ type: "kivo:close" })}
      onRetry={(id) => {
        const message = pending.find((item) => item.id === id);
        if (message) retry(message);
      }}
      composer={
        refused ? (
          <p className="text-muted-foreground py-2 text-center text-xs">
            Chat isn&apos;t available on this website.
          </p>
        ) : (
          <WidgetComposer inputRef={inputRef} onSend={send} />
        )
      }
      className="h-dvh w-full"
      style={widgetThemeStyle(color)}
    />
  );
}
