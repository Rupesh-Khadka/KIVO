import "server-only";
import { parseDomain } from "@kivo/shared/widget";

/** This computer, where owners try the widget before they deploy it. */
const DEVELOPMENT_HOSTS =
  process.env.NODE_ENV === "production" ? [] : ["localhost", "127.0.0.1"];

export function isDevelopmentHost(host: string): boolean {
  return DEVELOPMENT_HOSTS.includes(host);
}

/** Exact hostnames only: `example.com` doesn't include `www.example.com`. */
export function isAllowedHost(
  host: string,
  allowedDomains: readonly string[],
): boolean {
  return isDevelopmentHost(host) || allowedDomains.includes(host);
}

/** The policy that makes browsers refuse the widget on any other website. */
export function frameAncestors(allowedDomains: readonly string[]): string {
  // Only plain hostnames may go into the header.
  const domains = allowedDomains.filter((host) => parseDomain(host) === host);
  const sources = [...DEVELOPMENT_HOSTS, ...domains].flatMap((host) => [
    `http://${host}:*`,
    `https://${host}:*`,
  ]);
  return `frame-ancestors ${sources.join(" ") || "'none'"}`;
}
