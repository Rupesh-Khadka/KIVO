const UNITS = [
  ["day", 86_400_000, "d"],
  ["hour", 3_600_000, "h"],
  ["minute", 60_000, "m"],
] as const;

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function largestUnit(date: Date, now: number) {
  const elapsed = Math.max(0, now - date.getTime());
  const unit = UNITS.find(([, size]) => elapsed >= size);
  return unit && { unit, count: Math.floor(elapsed / unit[1]) };
}

/** "Just now", "5 minutes ago", "yesterday". Empty until the time is known. */
export function timeAgo(date: Date, now: number | null): string {
  if (now === null) return "";
  const age = largestUnit(date, now);
  return age ? relative.format(-age.count, age.unit[0]) : "Just now";
}

/** "now", "5m", "2h", "3d". */
export function shortAge(date: Date, now: number | null): string {
  if (now === null) return "";
  const age = largestUnit(date, now);
  return age ? `${age.count}${age.unit[2]}` : "now";
}
