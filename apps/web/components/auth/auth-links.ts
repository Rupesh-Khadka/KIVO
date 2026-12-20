import { safeReturnPath } from "@kivo/shared/auth";

export const RETURN_PATH_PARAM = "redirectTo";

/**
 * Builds an auth page href, carrying a safe `redirectTo` (dropped when it is
 * the default) plus any extra params such as `email`.
 */
export function authHref(
  path: string,
  params: {
    redirectTo?: string | null;
    [key: string]: string | null | undefined;
  } = {},
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (!value) continue;
    if (key === RETURN_PATH_PARAM) {
      const safe = safeReturnPath(value, "");
      if (safe && safe !== "/dashboard") search.set(key, safe);
    } else {
      search.set(key, value);
    }
  }
  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

/** Absolute same-origin URL for Better Auth callback URLs. */
export function absoluteUrl(path: string): string {
  return new URL(safeReturnPath(path), window.location.origin).toString();
}
