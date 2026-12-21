"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  emailSchema,
  safeReturnPath,
  verifyEmailSchema,
} from "@kivo/shared/auth";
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
import { authErrorMessage, readAuthError } from "@/lib/auth/errors";
import { authHref, RETURN_PATH_PARAM } from "@/lib/auth/links";
import { FormAlert } from "@/components/form/auth/form-alert";
import { OtpField } from "@/components/form/auth/otp-field";
import { useCooldown } from "@/hooks/use-cooldown";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

const linkClass =
  "text-primary rounded-sm font-medium whitespace-nowrap underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50";

const formSchema = verifyEmailSchema.extend({ email: emailSchema });
type FormValues = z.infer<typeof formSchema>;

export function VerifyEmailForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectTo = params.get(RETURN_PATH_PARAM);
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

  // `?sent=1` (from sign-up / forgot password): a code was just sent, so hold
  // the resend button for the cooldown instead of inviting an instant resend.
  const justSent = params.get("sent") === "1";
  useEffect(() => {
    if (justSent) startCooldown();
  }, [justSent, startCooldown]);

  // `?send=1` (from the `(user)` layout guard, for a session whose email isn't verified
  // yet): send one fresh code on arrival, then drop the flag from the URL.
  const autoSent = useRef(false);
  const shouldAutoSend = params.get("send") === "1" && knownEmail !== null;
  useEffect(() => {
    if (!shouldAutoSend || !knownEmail || autoSent.current) return;
    autoSent.current = true;
    router.replace(
      authHref("/auth/verify-email", { email: knownEmail, redirectTo }),
    );
    authClient.emailOtp
      .sendVerificationOtp({ email: knownEmail, type: "email-verification" })
      .then(() => {
        toast.success("We sent you a new code.");
        startCooldown();
      })
      .catch((err: unknown) => setFormError(authErrorMessage(err)));
  }, [shouldAutoSend, knownEmail, redirectTo, router, startCooldown]);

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
    defaultValues: { email: knownEmail ?? "", otp: "" },
  });

  async function onSubmit({ email, otp }: FormValues) {
    setFormError(null);
    try {
      await authClient.emailOtp.verifyEmail({ email, otp });
    } catch (err) {
      const { code } = readAuthError(err);
      // Defensive: a fresh sign-up never reaches this page already verified,
      // but a stale tab or second device can.
      if (code === "EMAIL_ALREADY_VERIFIED") {
        setNavigating(true);
        router.replace(
          authHref("/auth/sign-in", { redirectTo, notice: "verified" }),
        );
        return;
      }
      setFormError(authErrorMessage(err));
      setValue("otp", "");
      if (code === "OTP_EXPIRED" || code === "TOO_MANY_ATTEMPTS") {
        setNeedsNewCode(true);
      } else {
        setFocus("otp");
      }
      return;
    }
    setNavigating(true);
    // Auto sign-in after verification is on; confirm the session exists.
    let signedIn = false;
    try {
      const session = await authClient.getSession();
      signedIn = !!session?.data?.session;
    } catch {
      signedIn = false;
    }
    if (signedIn) {
      // A just-verified owner can't have a workspace yet (creating one needs
      // a verified email), so go straight to onboarding instead of bouncing
      // through the dashboard guards. No `router.refresh()`: dynamic pages are
      // never served from the client cache, so `replace` already renders
      // fresh, and a refresh would render the route a second time.
      router.replace(safeReturnPath(redirectTo, "/onboarding"));
    } else {
      router.replace(
        authHref("/auth/sign-in", { redirectTo, notice: "verified" }),
      );
    }
  }

  async function resend() {
    if (!(await trigger("email"))) return;
    setFormError(null);
    setResending(true);
    try {
      await authClient.emailOtp.sendVerificationOtp({
        email: getValues("email"),
        type: "email-verification",
      });
      toast.success("We sent a new code.");
      setNeedsNewCode(false);
      cooldown.start();
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  const busy = isSubmitting || navigating;

  return (
    <AuthCard
      title="Check your email"
      description={
        knownEmail ? (
          <>
            If{" "}
            <span className="text-foreground font-medium break-all">
              {knownEmail}
            </span>{" "}
            is new to KIVO, we sent a 6-digit code to it.{" "}
            <Link
              className={linkClass}
              href={authHref("/auth/sign-up", { redirectTo })}
            >
              Use a different email
            </Link>
          </>
        ) : (
          "Enter your email and the 6-digit code we sent you."
        )
      }
      footer={
        <>
          {knownEmail ? null : (
            <p className="text-center">
              Wrong email?{" "}
              <Link
                className={linkClass}
                href={authHref("/auth/sign-up", { redirectTo })}
              >
                Sign up again
              </Link>
            </p>
          )}
          <p className="text-center">
            Already have an account?{" "}
            <Link
              className={linkClass}
              href={authHref("/auth/sign-in", { redirectTo })}
            >
              Sign in
            </Link>
            {" · "}
            <Link
              className={linkClass}
              href={authHref("/auth/forgot-password", { email: knownEmail })}
            >
              Forgot password?
            </Link>
          </p>
        </>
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
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                onComplete={() => {
                  if (!busy) void handleSubmit(onSubmit)();
                }}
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
          <Button
            type="submit"
            size="lg"
            variant={needsNewCode ? "outline" : "default"}
            className="w-full"
            disabled={busy || needsNewCode}
            aria-busy={busy}
          >
            {busy ? "Verifying…" : "Verify email"}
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
