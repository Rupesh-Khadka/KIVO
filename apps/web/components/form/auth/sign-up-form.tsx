"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { signUpSchema, type SignUpInput } from "@kivo/shared/auth";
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
import { GoogleButton, OrDivider } from "@/components/auth/google-button";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

export function SignUpForm() {
  const router = useRouter();
  const redirectTo = useSearchParams().get(RETURN_PATH_PARAM);
  const [formError, setFormError] = useState<React.ReactNode>(null);
  const [navigating, setNavigating] = useNavigationPending();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(values: SignUpInput) {
    setFormError(null);
    try {
      await authClient.signUp.email(values);
    } catch (err) {
      const { code } = readAuthError(err);
      // Defensive: with email verification on, Better Auth answers an
      // existing email with a generic success, so this rarely fires.
      if (code?.startsWith("USER_ALREADY_EXISTS")) {
        setFormError(
          <>
            An account with this email already exists.{" "}
            <Link
              className="underline underline-offset-4"
              href={authHref("/auth/sign-in", { redirectTo })}
            >
              Sign in
            </Link>{" "}
            or{" "}
            <Link
              className="underline underline-offset-4"
              href={authHref("/auth/forgot-password", { email: values.email })}
            >
              reset your password
            </Link>
            .
          </>,
        );
      } else {
        setFormError(authErrorMessage(err));
      }
      return;
    }
    setNavigating(true);
    router.push(
      authHref("/auth/verify-email", {
        email: values.email,
        redirectTo,
        sent: "1",
      }),
    );
  }

  // Keep the button disabled between success and navigation (no double submit).
  const busy = isSubmitting || navigating;

  return (
    <AuthCard
      title="Create your account"
      description="Set up KIVO for your business."
      footer={
        <p>
          Already have an account?{" "}
          <Link
            className="text-primary focus-visible:ring-ring/50 rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3"
            href={authHref("/auth/sign-in", { redirectTo })}
          >
            Sign in
          </Link>
        </p>
      }
    >
      <div className="flex flex-col gap-4">
        <GoogleButton redirectTo={redirectTo} disabled={busy} />
        <OrDivider />
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit, () => setFormError(null))}
        >
          <FieldGroup className="gap-4">
            <FormAlert>{formError}</FormAlert>
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="name">Your name</FieldLabel>
              <Input
                id="name"
                autoComplete="name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                {...register("name")}
              />
              <FieldError id="name-error" errors={[errors.name]} />
            </Field>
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
            <Field data-invalid={!!errors.password}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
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
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={busy}
              aria-busy={busy}
            >
              {busy ? "Creating account…" : "Create account"}
            </Button>
          </FieldGroup>
        </form>
      </div>
    </AuthCard>
  );
}
