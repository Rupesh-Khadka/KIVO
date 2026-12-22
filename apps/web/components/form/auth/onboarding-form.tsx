"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isDefinedError } from "@orpc/client";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { useForm } from "react-hook-form";
import {
  WORKSPACE_NAME_MAX_LENGTH,
  workspaceNameInputSchema,
  type WorkspaceNameInput,
} from "@kivo/shared/workspace";
import { AuthCard } from "@/components/auth/auth-card";
import { FormAlert } from "@/components/form/auth/form-alert";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { orpc } from "@/lib/orpc/client";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

/** First-run step: "What's your business called?" → creates the workspace. */
export function OnboardingForm() {
  const router = useRouter();
  const [navigating, setNavigating] = useNavigationPending();
  const createWorkspace = useMutation(
    orpc.onboarding.createWorkspace.mutationOptions({
      onSuccess: () => {
        setNavigating(true);
        // `replace` alone renders the dashboard fresh; a `router.refresh()`
        // would render it a second time (session, membership and workspace
        // reads all over again) before the page settles.
        router.replace("/dashboard");
      },
      onError: (error) => {
        if (isDefinedError(error) && error.code === "UNAUTHORIZED") {
          setNavigating(true);
          router.replace("/auth/sign-in?redirectTo=%2Fonboarding");
        }
      },
    }),
  );
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<WorkspaceNameInput>({
    resolver: zodResolver(workspaceNameInputSchema),
    defaultValues: { name: "" },
  });

  const pending = createWorkspace.isPending || navigating;
  const serverError =
    createWorkspace.error &&
    !(
      isDefinedError(createWorkspace.error) &&
      createWorkspace.error.code === "UNAUTHORIZED"
    )
      ? "We couldn't create your workspace. Try again."
      : null;

  return (
    <AuthCard
      title="What's your business called?"
      description="This names your workspace. You can change it later."
    >
      <form
        noValidate
        onSubmit={handleSubmit((values) => {
          if (pending) return;
          createWorkspace.mutate(values);
        })}
      >
        <FieldGroup>
          <FormAlert>{serverError}</FormAlert>
          <Field data-invalid={errors.name ? true : undefined}>
            <FieldLabel htmlFor="workspace-name">Business name</FieldLabel>
            <Input
              id="workspace-name"
              autoComplete="organization"
              autoFocus
              maxLength={WORKSPACE_NAME_MAX_LENGTH}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={
                errors.name ? "workspace-name-error" : "workspace-name-help"
              }
              disabled={pending}
              {...register("name")}
            />
            {errors.name ? (
              <FieldError id="workspace-name-error">
                {errors.name.message}
              </FieldError>
            ) : (
              <FieldDescription id="workspace-name-help">
                For example, Acme Bakery.
              </FieldDescription>
            )}
          </Field>
          <Button type="submit" size="lg" disabled={pending} className="w-full">
            {pending ? "Creating workspace…" : "Continue"}
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  );
}
