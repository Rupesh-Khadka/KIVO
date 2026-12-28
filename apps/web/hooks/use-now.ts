import { useSyncExternalStore } from "react";

const TICK_MS = 30_000;
let now = 0;

function subscribe(onChange: () => void) {
  const timer = setInterval(() => {
    now = Date.now();
    onChange();
  }, TICK_MS);
  return () => clearInterval(timer);
}

function read(): number {
  // Refresh a value left over from before the last subscriber went away.
  if (Date.now() - now > TICK_MS * 2) now = Date.now();
  return now;
}

/**
 * The current time, updated twice a minute, for relative times. Null in the
 * server render, whose clock and timezone aren't the owner's.
 */
export function useNow(): number | null {
  return useSyncExternalStore<number | null>(subscribe, read, () => null);
}
