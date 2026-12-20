/**
 * PRD A-1a: passwordless sign-in uses a magic link; if links don't work with
 * Neon's shared sender, switch to an emailed 6-digit sign-in code. Set to
 * `"off"` to drop passwordless sign-in entirely.
 */
export type PasswordlessMode = "magic-link" | "email-otp" | "off";

export const PASSWORDLESS_MODE: PasswordlessMode = "magic-link";
