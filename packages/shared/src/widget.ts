import { z } from "zod";

export const WIDGET_COLORS = [
  "blue",
  "indigo",
  "violet",
  "pink",
  "red",
  "orange",
  "green",
] as const;
export type WidgetColor = (typeof WIDGET_COLORS)[number];

export const WIDGET_POSITIONS = ["bottom-left", "bottom-right"] as const;
export type WidgetPosition = (typeof WIDGET_POSITIONS)[number];

export const AGENT_NAME_MAX_LENGTH = 60;
export const GREETING_MAX_LENGTH = 300;
export const ALLOWED_DOMAINS_MAX = 50;

export const DEFAULT_GREETING = "Hi there! How can we help you today?";

/** The agent's name until the owner picks one (PRD W-6). */
export function defaultAgentName(workspaceName: string): string {
  return `${workspaceName} Agent`;
}

const HOSTNAME =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/;

/**
 * Reduces a typed or pasted address like `https://www.example.com/pricing` to
 * its hostname. Returns null when it isn't a domain.
 */
export function parseDomain(input: string): string | null {
  const host = input
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, "")
    .replace(/[/?#].*$/, "")
    .replace(/:\d+$/, "")
    .replace(/\.$/, "");
  return host.length <= 253 && HOSTNAME.test(host) ? host : null;
}

// NUL is the one character Postgres rejects in text columns.
const noNul = (value: string) => !value.includes("\u0000");

export const widgetSettingsSchema = z.object({
  agentName: z.string(),
  agentAvatarUrl: z.string().nullable(),
  color: z.enum(WIDGET_COLORS),
  position: z.enum(WIDGET_POSITIONS),
  greeting: z.string(),
  allowedDomains: z.array(z.string()),
  /** The widget has run on an allowed domain. */
  installed: z.boolean(),
});
export type WidgetSettings = z.infer<typeof widgetSettingsSchema>;

/** Only the fields present are changed. A blank name or greeting restores the default. */
export const widgetSettingsUpdateSchema = z
  .object({
    agentName: z.string().trim().max(AGENT_NAME_MAX_LENGTH).refine(noNul),
    color: z.enum(WIDGET_COLORS),
    position: z.enum(WIDGET_POSITIONS),
    greeting: z.string().trim().max(GREETING_MAX_LENGTH).refine(noNul),
    allowedDomains: z
      .array(
        z.string().refine((domain) => parseDomain(domain) === domain, {
          message: "Enter a domain like example.com.",
        }),
      )
      .max(ALLOWED_DOMAINS_MAX)
      .refine((domains) => new Set(domains).size === domains.length),
  })
  .partial();
export type WidgetSettingsUpdate = z.infer<typeof widgetSettingsUpdateSchema>;

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_EXTENSIONS = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
} as const;
export type AvatarMimeType = keyof typeof AVATAR_EXTENSIONS;
export const AVATAR_MIME_TYPES = Object.keys(
  AVATAR_EXTENSIONS,
) as AvatarMimeType[];

export const avatarUploadInputSchema = z.object({
  contentType: z.enum(AVATAR_MIME_TYPES),
  size: z.number().int().positive().max(AVATAR_MAX_BYTES),
});

const pageAddress = z.string().max(2000).nullable();

/** Where the widget is embedded, reported by the embed script. */
export const widgetPageSchema = z.object({
  page: pageAddress,
  referrer: pageAddress,
});
export type WidgetPage = z.infer<typeof widgetPageSchema>;

export const widgetStartInputSchema = widgetPageSchema.extend({
  workspaceId: z.uuid(),
  /** Hostname of the page the widget is on. */
  host: z.string().max(253),
  /** The stored visitor token, if there is one. */
  token: z.string().max(2000).nullable(),
  timezone: z.string().max(100).nullable(),
  language: z.string().max(35).nullable(),
});

/*
 * Messages between the embed script (on the customer's page) and the widget
 * iframe. Both sides also check which window a message came from.
 */
export type WidgetToEmbedMessage =
  | { type: "kivo:ready"; accent: string; position: WidgetPosition }
  | { type: "kivo:unread"; count: number }
  | { type: "kivo:close" };
export type EmbedToWidgetMessage =
  { type: "kivo:open"; page: string } | { type: "kivo:closed" };
