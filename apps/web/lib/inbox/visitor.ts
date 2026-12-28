import type { Visitor } from "@kivo/shared/conversation";

/** English name of an ISO code, or the code itself when it isn't one. */
function displayName(type: "region" | "language", code: string): string {
  try {
    return new Intl.DisplayNames("en", { type }).of(code) ?? code;
  } catch {
    return code;
  }
}

export const languageName = (code: string) => displayName("language", code);

/** "Lisbon, Portugal", or whichever part is known. */
export function visitorLocation({ city, country }: Visitor): string | null {
  const parts = [city, country && displayName("region", country)];
  return parts.filter(Boolean).join(", ") || null;
}

/** Visitors are anonymous, so they're named by where they are. */
export function visitorName(visitor: Visitor): string {
  const place =
    visitor.city ?? (visitor.country && displayName("region", visitor.country));
  return place ? `Visitor from ${place}` : "Visitor";
}

export function visitorLocalTime(
  { timezone }: Visitor,
  now: number | null,
): string | null {
  if (!timezone || now === null) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
    }).format(now);
  } catch {
    return null; // Not a timezone this browser knows.
  }
}
