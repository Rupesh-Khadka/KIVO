import { useLayoutEffect, useState } from "react";

/**
 * A "navigating away" flag that resets when the page is hidden.
 *
 * With `cacheComponents`, Next keeps left pages alive in React `<Activity>`
 * and restores their state on return. A plain `useState(true)` set before
 * `router.replace` would come back still `true` (e.g. a "Signing out…" button
 * after signing back in). The layout-effect cleanup runs when Activity hides
 * the page, so the flag is `false` again by the next visit.
 */
export function useNavigationPending() {
  const [pending, setPending] = useState(false);
  useLayoutEffect(() => () => setPending(false), []);
  return [pending, setPending] as const;
}
