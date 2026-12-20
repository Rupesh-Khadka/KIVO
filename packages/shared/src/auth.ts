import { z } from "zod";

/**
 * Auth form schemas shared by the dashboard forms (React Hook Form) and any
 * server-side use. Password limits match Better Auth's defaults (8–128).
 */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const EMAIL_OTP_LENGTH = 6;

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email.")
  .pipe(z.email("Enter a valid email address."));

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(PASSWORD_MAX_LENGTH, `Use at most ${PASSWORD_MAX_LENGTH} characters.`);

export const personNameSchema = z
  .string()
  .trim()
  .min(1, "Enter your name.")
  .max(80, "Use at most 80 characters.");

export const otpSchema = z
  .string()
  .trim()
  .regex(
    new RegExp(`^\\d{${EMAIL_OTP_LENGTH}}$`),
    `Enter the ${EMAIL_OTP_LENGTH}-digit code.`,
  );

export const signUpSchema = z.object({
  name: personNameSchema,
  email: emailSchema,
  password: passwordSchema,
});
export type SignUpInput = z.infer<typeof signUpSchema>;

export const signInSchema = z.object({
  email: emailSchema,
  // Don't enforce the length policy on sign-in: let the server say "wrong password".
  password: z.string().min(1, "Enter your password."),
});
export type SignInInput = z.infer<typeof signInSchema>;

export const emailOnlySchema = z.object({ email: emailSchema });
export type EmailOnlyInput = z.infer<typeof emailOnlySchema>;

export const verifyEmailSchema = z.object({ otp: otpSchema });
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;

export const resetPasswordSchema = z
  .object({
    otp: otpSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  });
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

/**
 * Returns `value` only if it is a same-origin relative path ("/dashboard?x=1").
 * Rejects absolute URLs, protocol-relative "//host", backslash tricks and
 * control characters; falls back to `fallback`.
 */
export function safeReturnPath(
  value: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 512) {
    return fallback;
  }
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const base = "http://kivo.invalid";
    const url = new URL(value, base);
    if (url.origin !== base) return fallback;
    const result = `${url.pathname}${url.search}${url.hash}`;
    // Re-check after the parser has resolved dot segments: "/..//evil.com"
    // normalizes to "//evil.com", which a browser treats as another origin.
    if (!result.startsWith("/") || result.startsWith("//")) return fallback;
    if (result.startsWith("/\\")) return fallback;
    return result;
  } catch {
    return fallback;
  }
}
