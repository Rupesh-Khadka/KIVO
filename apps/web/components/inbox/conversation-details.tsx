import type { ReactNode } from "react";
import {
  HANDOFF_REASONS,
  StateBadge,
  stateDescription,
} from "@/components/inbox/conversation-state";
import type { Conversation } from "./sample-conversations";

/** Visitor and conversation facts beside the thread. */
export function ConversationDetails({
  conversation,
}: {
  conversation: Conversation;
}) {
  const { visitor, state, reason } = conversation;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 text-sm">
      <Section title="Visitor">
        <Row label="Location">
          {visitor.city}, {visitor.country}
        </Row>
        <Row label="Local time" note={visitor.timezone}>
          {visitor.localTime}
        </Row>
        <Row label="Language">{visitor.language}</Row>
        <Row label="Device">{visitor.device}</Row>
        <Row label="Browser">{visitor.browser}</Row>
        <Row label="System">{visitor.system}</Row>
        <Row label="Current page">{visitor.page}</Row>
        <Row label="Came from">{visitor.referrer}</Row>
        <Row label="First seen">{visitor.firstSeen}</Row>
        <Row label="Last seen">{visitor.lastSeen}</Row>
        <Row label="Visits">{visitor.visits}</Row>
      </Section>
      <Section title="Conversation">
        <Row label="State" note={stateDescription(state)}>
          <StateBadge state={state} />
        </Row>
        {reason && <Row label="Handoff reason">{HANDOFF_REASONS[reason]}</Row>}
        <Row label="Started">{conversation.started}</Row>
        <Row label="Last message">{conversation.lastMessage}</Row>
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
