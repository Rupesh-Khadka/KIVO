import type { SystemEvent } from "@kivo/shared/conversation";
import type { WidgetColor, WidgetPosition } from "@kivo/shared/widget";

/** Everything the widget needs to render itself. */
export type WidgetAppearance = {
  agentName: string;
  agentAvatarUrl: string;
  color: WidgetColor;
  position: WidgetPosition;
  greeting: string;
  /** Off while the knowledge base has no ready source (PRD, "Agent off"). */
  agentOn: boolean;
  suggestedQuestions: readonly string[];
};

export type WidgetMessage = {
  id: string;
  author: "visitor" | "agent" | "member" | "system";
  body: string;
  /** What a `system` message records. */
  event?: SystemEvent | null;
  /** The person behind a `member` message or a notice. */
  senderName?: string | null;
  senderImage?: string | null;
  /** Set on a visitor's message that isn't saved yet. */
  delivery?: "sending" | "failed";
};
