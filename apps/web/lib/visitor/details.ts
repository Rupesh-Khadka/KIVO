import "server-only";
import type { VisitorDetails } from "@kivo/database";
import { geolocation } from "@vercel/functions";
import { UAParser } from "ua-parser-js";

/**
 * "example.com/pricing": without the query and hash, which can hold personal
 * data. Undefined when it isn't a web address.
 */
export function pageLabel(address: string | null): string | undefined {
  if (!address || !URL.canParse(address)) return undefined;
  const { protocol, host, pathname } = new URL(address);
  if (protocol !== "http:" && protocol !== "https:") return undefined;
  return host + (pathname === "/" ? "" : pathname);
}

const hostOf = (address: string | null) =>
  address && URL.canParse(address) ? new URL(address).host : null;

/**
 * Anonymous visitor details (PRD, section 4). Country and city come from
 * Vercel's headers, so they're unknown in development. Fields that aren't
 * known are left out, so an update keeps what was there.
 */
export function visitorDetails(
  headers: Headers,
  browser: {
    page: string | null;
    referrer: string | null;
    timezone: string | null;
    language: string | null;
  },
): VisitorDetails {
  const { country, city } = geolocation({ headers });
  const agent = new UAParser(headers.get("user-agent") ?? "").getResult();
  // Moving around the same site isn't where they came from.
  const cameFromElsewhere = hostOf(browser.referrer) !== hostOf(browser.page);
  const details: VisitorDetails = {
    country,
    city,
    timezone: browser.timezone,
    language: browser.language,
    device: agent.device.type
      ? agent.device.type[0]!.toUpperCase() + agent.device.type.slice(1)
      : "Desktop",
    browser: agent.browser.name,
    os: agent.os.name,
    page: pageLabel(browser.page),
    referrer: cameFromElsewhere ? pageLabel(browser.referrer) : undefined,
  };
  return Object.fromEntries(
    Object.entries(details).filter(([, value]) => value),
  );
}
