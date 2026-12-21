"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import {
  safeReturnPath,
  signInSchema,
  verifyEmailSchema,
  type SignInInput,
  type VerifyEmailInput,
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
import {
  authErrorMessage,
  callbackErrorMessage,
  lookup,
  readAuthError,
} from "@/lib/auth/errors";
import { absoluteUrl, authHref, RETURN_PATH_PARAM } from "@/lib/auth/links";
import { FormAlert } from "@/components/form/auth/form-alert";
import { GoogleButton, OrDivider } from "@/components/auth/google-button";
import { OtpField } from "@/components/form/auth/otp-field";
import { PASSWORDLESS_MODE } from "@/lib/auth/passwordless-mode";
import { useCooldown } from "@/hooks/use-cooldown";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

const NOTICES: Record<string, string> = {
  verified: "Email verified. Sign in to continue.",
  "password-reset": "Password updated. Sign in with your new password.",
};

const linkClass =
  "font-medium text-primary underline-offset-4 hover:underline rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

type View =
  | { kind: "form" }
  | { kind: "link-sent"; email: string }
  | { kind: "code"; email: string };

export function SignInForm() {
  const params = useSearchParams();
  const redirectTo = params.get(RETURN_PATH_PARAM);
  const notice = lookup(NOTICES, params.get("notice"));
  const callbackError = callbackErrorMessage(
    params.get("error"),
    params.get("via"),
  );
  const [view, setView] = useState<View>({ kind: "form" });
  const router = useRouter();
  const hasCallbackParams = params.has("error") || params.has("notice");

  // `?error=` / `?notice=` are one-shot: drop them so a reload or "Use a
  // different email" doesn't bring an old message back.
  useEffect(() => {
    if (!hasCallbackParams) return;
    router.replace(authHref("/auth/sign-in", { redirectTo }), {
      scroll: false,
    });
  }, [hasCallbackParams, redirectTo, router]);

  if (view.kind === "link-sent") {
    return (
      <LinkSent
        email={view.email}
        redirectTo={redirectTo}
        onBack={() => setView({ kind: "form" })}
      />
    );
  }
  if (view.kind === "code") {
    return (
      <SignInCode
        email={view.email}
        redirectTo={redirectTo}
        onBack={() => setView({ kind: "form" })}
      />
    );
  }
  return (
    <PasswordSignIn
      redirectTo={redirectTo}
      notice={notice}
      initialError={callbackError}
      onPasswordlessSent={(email) =>
        setView(
          PASSWORDLESS_MODE === "email-otp"
            ? { kind: "code", email }
            : { kind: "link-sent", email },
        )
      }
    />
  );
}

/** Sends the passwordless email for the active PASSWORDLESS_MODE. */
async function sendPasswordless(email: string, redirectTo: string | null) {
  if (PASSWORDLESS_MODE === "email-otp") {
    await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
    return;
  }
  await authClient.signIn.magicLink({
    email,
    callbackURL: absoluteUrl(safeReturnPath(redirectTo)),
    newUserCallbackURL: absoluteUrl("/onboarding"),
    errorCallbackURL: absoluteUrl("/auth/sign-in?via=magic-link"),
  });
}

function PasswordSignIn({
  redirectTo,
  notice,
  initialError,
  onPasswordlessSent,
}: {
  redirectTo: string | null;
  notice: string | null;
  initialError: string | null;
  onPasswordlessSent: (email: string) => void;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(initialError);
  const [navigating, setNavigating] = useNavigationPending();
  const [sendingLink, setSendingLink] = useState(false);
  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    control,
    formState: { errors, isSubmitting },
  } = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  const emailValue = useWatch({ control, name: "email" }).trim();

  async function onSubmit({ email, password }: SignInInput) {
    setFormError(null);
    try {
      await authClient.signIn.email({ email, password });
    } catch (err) {
      const { code } = readAuthError(err);
      if (code === "EMAIL_NOT_VERIFIED") {
        try {
          await authClient.emailOtp.sendVerificationOtp({
            email,
            type: "email-verification",
          });
        } catch {
          // The verify page offers "Send a new code" if this didn't go out.
        }
        setNavigating(true);
        router.push(
          authHref("/auth/verify-email", { email, redirectTo, sent: "1" }),
        );
        return;
      }
      setFormError(authErrorMessage(err));
      return;
    }
    setNavigating(true);
    // `replace` alone renders fresh (dynamic pages aren't client-cached); a
    // `router.refresh()` here would render the route a second time.
    router.replace(safeReturnPath(redirectTo, "/dashboard"));
  }

  async function onPasswordless() {
    if (!(await trigger("email"))) return;
    const email = getValues("email").trim();
    setFormError(null);
    setSendingLink(true);
    try {
      await sendPasswordless(email, redirectTo);
      onPasswordlessSent(email);
    } catch (err) {
      setFormError(authErrorMessage(err));
    } finally {
      setSendingLink(false);
    }
  }

  const busy = isSubmitting || navigating || sendingLink;

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your KIVO workspace."
      footer={
        <p>
          Don&apos;t have an account?{" "}
          <Link
            className={linkClass}
            href={authHref("/auth/sign-up", { redirectTo })}
          >
            Sign up
          </Link>
        </p>
      }
    >
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit, () => setFormError(null))}
      >
        <FieldGroup className="gap-5">
          <FormAlert tone="notice">{notice}</FormAlert>
          <FormAlert>{formError}</FormAlert>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@business.com"
              className="h-9"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              {...register("email")}
            />
            <FieldError id="email-error" errors={[errors.email]} />
          </Field>
          <Field data-invalid={!!errors.password}>
            <div className="flex items-center">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Link
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 ml-auto rounded-sm text-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3"
                href={authHref("/auth/forgot-password", {
                  email: emailValue || null,
                })}
              >
                Forgot your password?
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              className="h-9"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              {...register("password")}
            />
            <FieldError id="password-error" errors={[errors.password]} />
          </Field>
          <Field className="gap-2">
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={busy}
              aria-busy={isSubmitting || navigating}
            >
              {isSubmitting || navigating ? "Signing in…" : "Sign in"}
            </Button>
            {PASSWORDLESS_MODE === "off" ? null : (
              <Button
                type="button"
                variant="ghost"
                size="lg"
                className="w-full"
                onClick={onPasswordless}
                disabled={busy}
                aria-busy={sendingLink}
              >
                {sendingLink
                  ? "Sending…"
                  : PASSWORDLESS_MODE === "email-otp"
                    ? "Email me a sign-in code"
                    : "Email me a sign-in link"}
              </Button>
            )}
          </Field>
          <OrDivider />
          <GoogleButton redirectTo={redirectTo} disabled={busy} />
        </FieldGroup>
      </form>
    </AuthCard>
  );
}

function ResendRow({
  email,
  redirectTo,
  onBack,
}: {
  email: string;
  redirectTo: string | null;
  onBack: () => void;
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cooldown = useCooldown(30);
  const { start: startCooldown } = cooldown;

  // A link or code was just sent: wait before offering another, since each
  // send replaces the previous one.
  useEffect(() => {
    startCooldown();
  }, [startCooldown]);

  async function resend() {
    setError(null);
    setSending(true);
    try {
      await sendPasswordless(email, redirectTo);
      toast.success(
        PASSWORDLESS_MODE === "email-otp"
          ? "We sent a new code."
          : "We sent a new link.",
      );
      cooldown.start();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <FormAlert>{error}</FormAlert>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={resend}
        disabled={sending || cooldown.active}
        aria-busy={sending}
      >
        {sending
          ? "Sending…"
          : cooldown.active
            ? `Send again in ${cooldown.left}s`
            : "Send again"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="lg"
        className="w-full"
        onClick={onBack}
      >
        Use a different email
      </Button>
    </div>
  );
}

function LinkSent({
  email,
  redirectTo,
  onBack,
}: {
  email: string;
  redirectTo: string | null;
  onBack: () => void;
}) {
  return (
    <AuthCard
      title="Check your email"
      focusTitle
      description={
        <>
          We sent a sign-in link to{" "}
          <span className="text-foreground font-medium">{email}</span>. It
          expires in 5 minutes.
        </>
      }
    >
      <ResendRow email={email} redirectTo={redirectTo} onBack={onBack} />
    </AuthCard>
  );
}

/** A-1a fallback: emailed 6-digit sign-in code. */
function SignInCode({
  email,
  redirectTo,
  onBack,
}: {
  email: string;
  redirectTo: string | null;
  onBack: () => void;
}) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [navigating, setNavigating] = useNavigationPending();
  const {
    control,
    handleSubmit,
    setValue,
    setFocus,
    formState: { isSubmitting },
  } = useForm<VerifyEmailInput>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { otp: "" },
  });

  async function onSubmit({ otp }: VerifyEmailInput) {
    setFormError(null);
    try {
      await authClient.signIn.emailOtp({ email, otp });
      setNavigating(true);
      router.replace(safeReturnPath(redirectTo, "/dashboard"));
    } catch (err) {
      setFormError(authErrorMessage(err));
      setValue("otp", "");
      setFocus("otp");
    }
  }

  const busy = isSubmitting || navigating;

  return (
    <AuthCard
      title="Check your email"
      focusTitle
      description={
        <>
          Enter the 6-digit code we sent to{" "}
          <span className="text-foreground font-medium">{email}</span>.
        </>
      }
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <FormAlert>{formError}</FormAlert>
          <Controller
            control={control}
            name="otp"
            render={({ field, fieldState }) => (
              <OtpField
                label="Sign-in code"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                inputRef={field.ref}
                onComplete={() => {
                  if (!busy) void handleSubmit(onSubmit)();
                }}
                error={fieldState.error}
                disabled={navigating}
                autoFocus
              />
            )}
          />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy}
            aria-busy={busy}
          >
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <ResendRow email={email} redirectTo={redirectTo} onBack={onBack} />
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
