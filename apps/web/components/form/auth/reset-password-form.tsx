"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { emailSchema, resetPasswordSchema } from "@kivo/shared/auth";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AuthCard } from "@/components/auth/auth-card";
import {
  authErrorMessage,
  GENERIC_ERROR,
  RATE_LIMITED,
  readAuthError,
} from "@/lib/auth/errors";
import { authHref } from "@/lib/auth/links";
import { FormAlert } from "@/components/form/auth/form-alert";
import { OtpField } from "@/components/form/auth/otp-field";
import { useCooldown } from "@/hooks/use-cooldown";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

const linkClass =
  "text-primary rounded-sm font-medium whitespace-nowrap underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50";

// `resetPasswordSchema` is refined (confirm must match), so intersect rather than extend.
const formSchema = z.intersection(
  z.object({ email: emailSchema }),
  resetPasswordSchema,
);
type FormValues = z.infer<typeof formSchema>;

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const emailParam = emailSchema.safeParse(params.get("email") ?? "");
  const knownEmail = emailParam.success ? emailParam.data : null;

  const [formError, setFormError] = useState<string | null>(null);
  const [navigating, setNavigating] = useNavigationPending();
  const [resending, setResending] = useState(false);
  // Set after OTP_EXPIRED / TOO_MANY_ATTEMPTS: Better Auth deletes the code
  // after 3 wrong tries, so later tries can't succeed until a new one is sent.
  const [needsNewCode, setNeedsNewCode] = useState(false);
  const cooldown = useCooldown(30);
  const startCooldown = cooldown.start;

  // `?sent=1` (from forgot password): a code was just sent.
  const justSent = params.get("sent") === "1";
  useEffect(() => {
    if (justSent) startCooldown();
  }, [justSent, startCooldown]);

  const {
    control,
    register,
    handleSubmit,
    getValues,
    trigger,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: knownEmail ?? "",
      otp: "",
      password: "",
      confirmPassword: "",
    },
  });

  async function onSubmit({ email, otp, password }: FormValues) {
    setFormError(null);
    try {
      await authClient.emailOtp.resetPassword({ email, otp, password });
    } catch (err) {
      const { code } = readAuthError(err);
      if (code === "OTP_EXPIRED" || code === "TOO_MANY_ATTEMPTS") {
        setValue("otp", "");
        setNeedsNewCode(true);
      } else if (code === "INVALID_OTP") {
        setValue("otp", "");
        setFocus("otp");
      }
      setFormError(authErrorMessage(err));
      return;
    }
    // Reset revokes every session, so the owner signs in again.
    setNavigating(true);
    router.replace(authHref("/auth/sign-in", { notice: "password-reset" }));
  }

  async function resend() {
    if (!(await trigger("email"))) return;
    setFormError(null);
    setResending(true);
    try {
      await authClient.emailOtp.requestPasswordReset({
        email: getValues("email"),
      });
    } catch (err) {
      const { status } = readAuthError(err);
      if (status === 429) {
        setFormError(RATE_LIMITED);
        return;
      }
      // Network failure or server error: nothing was sent, so say so.
      if (status === null || status >= 500) {
        setFormError(GENERIC_ERROR);
        return;
      }
      // Other 4xx: stay neutral about whether the account exists.
    } finally {
      setResending(false);
    }
    toast.success("If an account exists, we sent a new code.");
    setNeedsNewCode(false);
    cooldown.start();
  }
  const busy = isSubmitting || navigating;

  return (
    <AuthCard
      title="Set a new password"
      description={
        knownEmail ? (
          <>
            If an account exists for{" "}
            <span className="text-foreground font-medium break-all">
              {knownEmail}
            </span>
            , we sent it a 6-digit code.{" "}
            <Link
              className={linkClass}
              href={authHref("/auth/forgot-password")}
            >
              Use a different email
            </Link>
          </>
        ) : (
          "Enter your email, the 6-digit code we sent you, and a new password."
        )
      }
      footer={
        <p>
          <Link className={linkClass} href="/auth/sign-in">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <FormAlert>{formError}</FormAlert>
          {knownEmail ? null : (
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                {...register("email")}
              />
              <FieldError id="email-error" errors={[errors.email]} />
            </Field>
          )}
          <Controller
            control={control}
            name="otp"
            render={({ field, fieldState }) => (
              <OtpField
                label="Reset code"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                error={fieldState.error}
                disabled={navigating || needsNewCode}
                autoFocus={!!knownEmail}
              />
            )}
          />
          {needsNewCode ? (
            <p className="text-muted-foreground text-center text-sm">
              Send a new code to keep going.
            </p>
          ) : null}
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">New password</FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              aria-describedby={
                errors.password ? "password-error" : "password-hint"
              }
              {...register("password")}
            />
            {errors.password ? (
              <FieldError id="password-error" errors={[errors.password]} />
            ) : (
              <p id="password-hint" className="text-muted-foreground text-xs">
                At least 8 characters.
              </p>
            )}
          </Field>
          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword">
              Confirm new password
            </FieldLabel>
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              aria-describedby={
                errors.confirmPassword ? "confirmPassword-error" : undefined
              }
              {...register("confirmPassword")}
            />
            <FieldError
              id="confirmPassword-error"
              errors={[errors.confirmPassword]}
            />
          </Field>
          <Button
            type="submit"
            size="lg"
            variant={needsNewCode ? "outline" : "default"}
            className="w-full"
            disabled={busy || needsNewCode}
            aria-busy={busy}
          >
            {busy ? "Updating…" : "Update password"}
          </Button>
          <Button
            type="button"
            size="lg"
            variant={needsNewCode ? "default" : "ghost"}
            className="w-full"
            onClick={resend}
            disabled={resending || cooldown.active || busy}
            aria-busy={resending}
          >
            {resending
              ? "Sending…"
              : cooldown.active
                ? `Send a new code in ${cooldown.left}s`
                : "Send a new code"}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
