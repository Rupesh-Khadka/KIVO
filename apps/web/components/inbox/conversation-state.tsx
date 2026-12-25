import { Badge } from "@/components/ui/badge";
import type {
  Conversation,
  ConversationState,
  HandoffReason,
} from "./sample-conversations";

const STATES = {
  waiting: {
    label: "Waiting",
    variant: "default",
    description: "Waiting for you to take over",
  },
  human: {
    label: "You",
    variant: "secondary",
    description: "You're replying",
  },
  ai: {
    label: "Agent",
    variant: "secondary",
    description: "The agent is replying",
  },
  closed: {
    label: "Closed",
    variant: "outline",
    description: "This conversation has ended",
  },
} as const;

export const HANDOFF_REASONS: Record<HandoffReason, string> = {
  low_confidence: "The agent wasn't sure of the answer",
  no_relevant_knowledge: "The knowledge base doesn't cover this",
  visitor_requested: "The visitor asked for a person",
  agent_off: "The agent is off",
};

export function stateDescription(state: ConversationState): string {
  return STATES[state].description;
}

/** Who is handling the conversation. */
export function StateBadge({ state }: { state: ConversationState }) {
  const { label, variant } = STATES[state];
  // The border keeps the grey badge visible on a selected (grey) list item.
  return (
    <Badge
      variant={variant}
      className={variant === "secondary" ? "border-border" : undefined}
    >
      {label}
    </Badge>
  );
}

/** Visitors are anonymous, so they're named by where they are. */
export function visitorName({ visitor }: Conversation): string {
  return `Visitor from ${visitor.city}`;
}
