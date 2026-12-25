import type { WidgetMessage } from "@/components/widget/types";
import type {
  WidgetColor,
  WidgetPosition,
} from "@/components/widget/widget-theme";

/**
 * Placeholder data for the home page. Nothing here is stored: there is no
 * widget settings table or procedure yet. Once `@kivo/shared` has a widget
 * settings contract, replace this file with oRPC queries.
 */
export type WidgetSettings = {
  agentName: string;
  color: WidgetColor;
  position: WidgetPosition;
  greeting: string;
  allowedDomains: string[];
};

export const SAMPLE_SETTINGS: WidgetSettings = {
  agentName: "Acme Agent",
  color: "blue",
  position: "bottom-right",
  greeting: "Hi there! How can we help you today?",
  allowedDomains: [],
};

export const SAMPLE_QUESTIONS: readonly string[] = [
  "Do you ship to Canada?",
  "What is your return policy?",
  "How do I track my order?",
  "Which payment methods do you accept?",
];

export const SAMPLE_CONVERSATION: readonly WidgetMessage[] = [
  { id: "visitor-1", author: "visitor", body: "Do you ship to Canada?" },
  {
    id: "agent-1",
    author: "agent",
    body: "Yes, we ship to Canada. Orders usually arrive within 5 to 8 business days, and you'll get a tracking link by email once it's on its way.",
  },
];

export const SAMPLE_SNIPPET = `<script
  src="https://kivo.example/embed.js"
  data-workspace="ws_sample_123"
  async
></script>`;
