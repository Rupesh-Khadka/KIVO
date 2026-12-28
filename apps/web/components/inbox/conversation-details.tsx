import type { ConversationSummary } from "@kivo/shared/conversation";
import type { ReactNode } from "react";
import {
  HANDOFF_REASONS,
  StateBadge,
  stateDescription,
} from "@/components/inbox/conversation-state";
import { useNow } from "@/hooks/use-now";
import {
  languageName,
  visitorLocalTime,
  visitorLocation,
} from "@/lib/inbox/visitor";
import { timeAgo } from "@/lib/relative-time";

const UNKNOWN = "Unknown";

/** Visitor and conversation facts beside the thread. */
export function ConversationDetails({
  conversation,
}: {
  conversation: ConversationSummary;
}) {
  const now = useNow();
  const { visitor, state, handoffReason } = conversation;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 text-sm">
      <Section title="Visitor">
        <Row label="Location">{visitorLocation(visitor) ?? UNKNOWN}</Row>
        <Row label="Local time" note={visitor.timezone ?? undefined}>
          {visitorLocalTime(visitor, now) ?? UNKNOWN}
        </Row>
        <Row label="Language">
          {visitor.language ? languageName(visitor.language) : UNKNOWN}
        </Row>
        <Row label="Device">{visitor.device ?? UNKNOWN}</Row>
        <Row label="Browser">{visitor.browser ?? UNKNOWN}</Row>
        <Row label="System">{visitor.os ?? UNKNOWN}</Row>
        <Row label="Current page">{visitor.page ?? UNKNOWN}</Row>
        <Row label="Came from">{visitor.referrer ?? "Direct"}</Row>
        <Row label="First seen">{timeAgo(visitor.firstSeenAt, now)}</Row>
        <Row label="Last seen">{timeAgo(visitor.lastSeenAt, now)}</Row>
        <Row label="Visits">{visitor.visitCount}</Row>
      </Section>
      <Section title="Conversation">
        <Row label="State" note={stateDescription(state)}>
          <StateBadge state={state} />
        </Row>
        {handoffReason && (
          <Row label="Handoff reason">{HANDOFF_REASONS[handoffReason]}</Row>
        )}
        <Row label="Started">{timeAgo(conversation.createdAt, now)}</Row>
        <Row label="Last message">
          {timeAgo(conversation.lastMessageAt, now)}
        </Row>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-semibold">{title}</h3>
      <dl className="flex flex-col gap-3">{children}</dl>
    </section>
  );
}

function Row({
  label,
  note,
  children,
}: {
  label: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">
        {children}
        {note && (
          <span className="text-muted-foreground mt-0.5 block text-xs">
            {note}
          </span>
        )}
      </dd>
    </div>
  );
}
