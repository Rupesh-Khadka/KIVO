import type { WidgetColor, WidgetPosition } from "./widget-theme";

/** Everything the widget needs to render itself. */
export type WidgetAppearance = {
  agentName: string;
  agentAvatarUrl: string;
  color: WidgetColor;
  position: WidgetPosition;
  greeting: string;
  suggestedQuestions: readonly string[];
};

export type WidgetMessage = {
  id: string;
  author: "visitor" | "agent";
  body: string;
};
