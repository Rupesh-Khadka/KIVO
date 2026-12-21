"use client";

import { safeReturnPath } from "@kivo/shared/auth";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { FieldSeparator } from "@/components/ui/field";
import { authErrorMessage } from "@/lib/auth/errors";
import { absoluteUrl } from "@/lib/auth/links";
import { FormAlert } from "@/components/form/auth/form-alert";
import { useNavigationPending } from "@/hooks/use-navigation-pending";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.96 10.96 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52Z"
      />
    </svg>
  );
}

/**
 * "Continue with Google". Callback URLs are absolute on this origin: the OAuth
 * round trip ends on Neon's hosted auth server, which redirects back to them.
 */
export function GoogleButton({
  redirectTo,
  disabled,
}: {
  redirectTo: string | null;
  disabled?: boolean;
}) {
  const [pending, setPending] = useNavigationPending();
  const [error, setError] = useState<string | null>(null);

  // Coming back from Google via the back button can restore this page from
  // the back/forward cache with the button still busy.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setPending(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, [setPending]);

  async function onClick() {
    setError(null);
    setPending(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: absoluteUrl(safeReturnPath(redirectTo)),
        newUserCallbackURL: absoluteUrl("/onboarding"),
        errorCallbackURL: absoluteUrl("/auth/sign-in?via=google"),
      });
      // The browser is navigating to Google; keep the button busy.
    } catch (err) {
      setError(authErrorMessage(err));
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={onClick}
        disabled={disabled || pending}
        aria-busy={pending}
      >
        <GoogleIcon />
        {pending ? "Opening Google…" : "Continue with Google"}
      </Button>
      <FormAlert>{error}</FormAlert>
    </div>
  );
}

export function OrDivider() {
  return (
    <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
      Or continue with
    </FieldSeparator>
  );
}
