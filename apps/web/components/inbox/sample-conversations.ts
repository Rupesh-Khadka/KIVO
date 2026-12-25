/**
 * Placeholder data for the inbox UI. Nothing here is stored: there are no
 * conversation tables or procedures yet. Once `@kivo/shared` has a
 * conversations contract, replace this file with oRPC queries.
 */
export type ConversationState = "ai" | "waiting" | "human" | "closed";

export type HandoffReason =
  | "low_confidence"
  | "no_relevant_knowledge"
  | "visitor_requested"
  | "agent_off";

/** One entry in the thread, oldest first. */
export type ThreadItem = { id: string } & (
  | { kind: "greeting"; body: string }
  | {
      kind: "message";
      from: "visitor" | "agent" | "owner";
      body: string;
      time: string;
      declined?: boolean;
    }
  | { kind: "event"; body: string; time: string }
);

/** Anonymous visitor details captured by the widget (PRD, section 4). */
export type Visitor = {
  city: string;
  country: string;
  localTime: string;
  timezone: string;
  language: string;
  device: string;
  browser: string;
  system: string;
  page: string;
  referrer: string;
  firstSeen: string;
  lastSeen: string;
  visits: number;
};

export type Conversation = {
  id: string;
  state: ConversationState;
  reason?: HandoffReason;
  unread: boolean;
  /** Short age for the list, e.g. "4m". */
  age: string;
  started: string;
  lastMessage: string;
  visitor: Visitor;
  thread: ThreadItem[];
};

const GREETING: ThreadItem = {
  id: "greeting",
  kind: "greeting",
  body: "Hi there! How can we help you today?",
};

export const SAMPLE_CONVERSATIONS: Conversation[] = [
  {
    id: "c_lisbon",
    state: "waiting",
    reason: "low_confidence",
    unread: true,
    age: "3m",
    started: "8 minutes ago",
    lastMessage: "3 minutes ago",
    visitor: {
      city: "Lisbon",
      country: "Portugal",
      localTime: "15:20",
      timezone: "Europe/Lisbon",
      language: "Portuguese (Portugal)",
      device: "Desktop",
      browser: "Chrome",
      system: "macOS",
      page: "example.com/pricing",
      referrer: "google.com",
      firstSeen: "6 days ago",
      lastSeen: "1 minute ago",
      visits: 4,
    },
    thread: [
      GREETING,
      {
        id: "m1",
        kind: "message",
        from: "visitor",
        body: "Hello! We're a school with 30 teachers. Is there a price for education?",
        time: "7 minutes ago",
      },
      {
        id: "e1",
        kind: "event",
        body: "Handed to you: the agent wasn't sure of the answer",
        time: "7 minutes ago",
      },
      {
        id: "m2",
        kind: "message",
        from: "visitor",
        body: "And can we pay by bank transfer?",
        time: "3 minutes ago",
      },
    ],
  },
  {
    id: "c_denver",
    state: "waiting",
    reason: "visitor_requested",
    unread: true,
    age: "12m",
    started: "20 minutes ago",
    lastMessage: "12 minutes ago",
    visitor: {
      city: "Denver",
      country: "United States",
      localTime: "08:20",
      timezone: "America/Denver",
      language: "English (United States)",
      device: "Phone",
      browser: "Safari",
      system: "iOS",
      page: "example.com/orders",
      referrer: "Direct",
      firstSeen: "2 months ago",
      lastSeen: "10 minutes ago",
      visits: 11,
    },
    thread: [
      GREETING,
      {
        id: "m1",
        kind: "message",
        from: "visitor",
        body: "My parcel hasn't moved since Monday.",
        time: "19 minutes ago",
      },
      {
        id: "m2",
        kind: "message",
        from: "agent",
        body: "Tracking can pause for a few days between depots. You can follow the parcel from the link in your shipping email.",
        time: "19 minutes ago",
      },
      {
        id: "m3",
        kind: "message",
        from: "visitor",
        body: "I've checked that link every day. Please let me talk to someone.",
        time: "12 minutes ago",
      },
      {
        id: "e1",
        kind: "event",
        body: "Handed to you: the visitor asked for a person",
        time: "12 minutes ago",
      },
    ],
  },
  {
    id: "c_oslo",
    state: "waiting",
    reason: "no_relevant_knowledge",
    unread: false,
    age: "1h",
    started: "1 hour ago",
    lastMessage: "1 hour ago",
    visitor: {
      city: "Oslo",
      country: "Norway",
      localTime: "16:20",
      timezone: "Europe/Oslo",
      language: "Norwegian",
      device: "Desktop",
      browser: "Firefox",
      system: "Windows",
      page: "example.com/docs/import",
      referrer: "example.com/docs",
      firstSeen: "1 hour ago",
      lastSeen: "40 minutes ago",
      visits: 1,
    },
    thread: [
      GREETING,
      {
        id: "m1",
        kind: "message",
        from: "visitor",
        body: "Does the importer keep the original creation dates?",
        time: "1 hour ago",
      },
      {
        id: "e1",
        kind: "event",
        body: "Handed to you: the knowledge base doesn't cover this",
        time: "1 hour ago",
      },
    ],
  },
  {
    id: "c_seoul",
    state: "ai",
    unread: false,
    age: "2m",
    started: "6 minutes ago",
    lastMessage: "2 minutes ago",
    visitor: {
      city: "Seoul",
      country: "South Korea",
      localTime: "00:20",
      timezone: "Asia/Seoul",
      language: "Korean",
      device: "Desktop",
      browser: "Edge",
      system: "Windows",
      page: "example.com",
      referrer: "bing.com",
      firstSeen: "6 minutes ago",
      lastSeen: "Just now",
      visits: 1,
    },
    thread: [
      GREETING,
      {
        id: "m1",
        kind: "message",
        from: "visitor",
        body: "Write me a poem about the sea.",
        time: "6 minutes ago",
      },
      {
        id: "m2",
        kind: "message",
        from: "agent",
        body: "I can only help with questions about our product. Is there something I can look up for you?",
        time: "6 minutes ago",
        declined: true,
      },
      {
        id: "m3",
        kind: "message",
        from: "visitor",
        body: "Fair enough. How do I reset my password?",
        time: "3 minutes ago",
      },
      {
        id: "m4",
        kind: "message",
        from: "agent",
        body: "Open the sign-in page, choose “Forgot password”, and follow the link we email you.",
        time: "2 minutes ago",
      },
    ],
  },
  {
    id: "c_nairobi",
    state: "human",
    unread: false,
    age: "26m",
    started: "45 minutes ago",
    lastMessage: "26 minutes ago",
    visitor: {
      city: "Nairobi",
      country: "Kenya",
      localTime: "18:20",
      timezone: "Africa/Nairobi",
      language: "English (Kenya)",
      device: "Phone",
      browser: "Chrome",
      system: "Android",
      page: "example.com/account",
      referrer: "Direct",
      firstSeen: "3 weeks ago",
      lastSeen: "25 minutes ago",
      visits: 7,
    },
    thread: [
      GREETING,
      {
        id: "m1",
        kind: "message",
        from: "visitor",
        body: "I was charged twice this month.",
        time: "45 minutes ago",
      },
      {
        id: "e1",
        kind: "event",
        body: "You took over",
        time: "30 minutes ago",
      },
      {
        id: "m2",
        kind: "message",
        from: "owner",
        body: "Sorry about that. I can see both charges, and I'm looking into it now.",
        time: "26 minutes ago",
      },
    ],
  },
  {
    id: "c_lyon",
    state: "closed",
    unread: false,
    age: "1d",
    started: "Yesterday",
    lastMessage: "Yesterday",
    visitor: {
      city: "Lyon",
      country: "France",
      localTime: "16:20",
      timezone: "Europe/Paris",
      language: "French (France)",
      device: "Tablet",
      browser: "Safari",
      system: "iPadOS",
      page: "example.com/features",
      referrer: "google.com",
      firstSeen: "Yesterday",
      lastSeen: "Yesterday",
      visits: 2,
    },
    thread: [
      GREETING,
      {
        id: "m1",
        kind: "message",
        from: "visitor",
        body: "Can I export my data as CSV?",
        time: "Yesterday",
      },
      {
        id: "m2",
        kind: "message",
        from: "agent",
        body: "Yes. Go to Settings, then Export, and choose CSV.",
        time: "Yesterday",
      },
      {
        id: "m3",
        kind: "message",
        from: "visitor",
        body: "Perfect, thanks!",
        time: "Yesterday",
      },
      {
        id: "e1",
        kind: "event",
        body: "Conversation closed",
        time: "Yesterday",
      },
    ],
  },
];
