"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  emailOnlySchema,
  emailSchema,
  type EmailOnlyInput,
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
import { GENERIC_ERROR, RATE_LIMITED, readAuthError } from "@/lib/auth/errors";
import { authHref } from "@/lib/auth/links";
import { FormAlert } from "@/components/form/auth/form-alert";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

export function ForgotPasswordForm() {
  const router = useRouter();
  const emailParam = emailSchema.safeParse(
    useSearchParams().get("email") ?? "",
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [navigating, setNavigating] = useNavigationPending();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailOnlyInput>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: emailParam.success ? emailParam.data : "" },
  });

  async function onSubmit({ email }: EmailOnlyInput) {
    setFormError(null);
    try {
      await authClient.emailOtp.requestPasswordReset({ email });
    } catch (err) {
      const { status } = readAuthError(err);
      if (status === 429) {
        setFormError(RATE_LIMITED);
        return;
      }
      // Network failure or server error: nothing was sent, so stay here.
      if (status === null || status >= 500) {
        setFormError(GENERIC_ERROR);
        return;
      }
      // Other 4xx: stay neutral about whether the account exists.
    }
    setNavigating(true);
    router.push(authHref("/auth/reset-password", { email, sent: "1" }));
  }

  const busy = isSubmitting || navigating;

  return (
    <AuthCard
      title="Reset your password"
      description="Enter your email and we'll send you a 6-digit code."
      footer={
        <p>
          Remembered it?{" "}
          <Link
            className="text-primary focus-visible:ring-ring/50 rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3"
            href="/auth/sign-in"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <FormAlert>{formError}</FormAlert>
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
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy}
            aria-busy={busy}
          >
            {busy ? "Sending…" : "Send code"}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
