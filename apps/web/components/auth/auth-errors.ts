/**
 * Maps Neon Auth (Better Auth) failures to short, plain messages.
 *
 * `authClient` methods throw an `AuthHttpError` on non-OK responses. The raw
 * Better Auth code and HTTP status live on `err.error` (`.message` can be
 * generic), so read those first and fall back to the top-level fields.
 */

/** Own-property lookup, so query values like "constructor" can't match. */
export function lookup(
  table: Record<string, string>,
  key: string | null | undefined,
): string | null {
  return key && Object.hasOwn(table, key) ? table[key]! : null;
}

export type AuthFailure = { code: string | null; status: number | null };

export function readAuthError(err: unknown): AuthFailure {
  if (typeof err !== "object" || err === null) {
    return { code: null, status: null };
  }
  const outer = err as Record<string, unknown>;
  const inner =
    typeof outer.error === "object" && outer.error !== null
      ? (outer.error as Record<string, unknown>)
      : {};
  const code =
    (typeof inner.code === "string" && inner.code) ||
    (typeof outer.code === "string" && outer.code) ||
    null;
  const status =
    (typeof inner.status === "number" && inner.status) ||
    (typeof outer.status === "number" && outer.status) ||
    null;
  return { code, status };
}

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Email or password is incorrect.",
  INVALID_PASSWORD: "Email or password is incorrect.",
  EMAIL_NOT_VERIFIED: "Verify your email to continue.",
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters.",
  PASSWORD_TOO_LONG: "Use at most 128 characters.",
  INVALID_EMAIL: "Enter a valid email address.",
  INVALID_OTP: "That code isn't right.",
  OTP_EXPIRED: "That code expired. Send a new one.",
  TOO_MANY_ATTEMPTS: "Too many tries. Send a new code.",
  EMAIL_ALREADY_VERIFIED: "This email is already verified. Sign in instead.",
  INVALID_TOKEN: "That sign-in link expired or was already used.",
  EXPIRED_TOKEN: "That sign-in link expired or was already used.",
};

export const GENERIC_ERROR = "Something went wrong. Try again.";
export const RATE_LIMITED = "Too many requests. Wait a minute and try again.";

export function authErrorMessage(err: unknown): string {
  const { code, status } = readAuthError(err);
  if (status === 429) return RATE_LIMITED;
  return lookup(MESSAGES, code) ?? GENERIC_ERROR;
}

/** Errors that Better Auth / Google append to `errorCallbackURL` as `?error=`. */
const CALLBACK_MESSAGES: Record<string, string> = {
  INVALID_TOKEN: "That sign-in link expired or was already used.",
  EXPIRED_TOKEN: "That sign-in link expired or was already used.",
  access_denied: "Google sign-in was cancelled.",
  email_not_verified: "Your Google email isn't verified.",
  unable_to_link_account:
    "We couldn't link Google to your account. Sign in with your password.",
  account_already_linked_to_different_user:
    "That Google account is linked to a different KIVO account.",
  state_not_found: "Sign-in timed out. Try again.",
  state_mismatch: "Sign-in timed out. Try again.",
  invalid_code: "Google sign-in didn't finish. Try again.",
};

/**
 * Readable message for `?error=` on the sign-in page (`via` names the flow
 * that set it). Never echoes the raw query value or `error_description`.
 */
export function callbackErrorMessage(
  error: string | null,
  via: string | null,
): string | null {
  if (!error) return null;
  const known = lookup(CALLBACK_MESSAGES, error);
  if (known) return known;
  if (via === "magic-link") {
    return "That sign-in link didn't work. Request a new one.";
  }
  if (via === "google") return "Google sign-in didn't finish. Try again.";
  return "Sign-in didn't finish. Try again.";
}
