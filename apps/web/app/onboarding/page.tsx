import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app/app-shell";
import { OnboardingForm } from "@/components/app/onboarding-form";
import { SignOutButton } from "@/components/app/sign-out-button";
import { AuthFrame } from "@/components/auth/auth-frame";
import { requireOnboarding } from "@/lib/auth/gate";

export const metadata: Metadata = { title: "Name your business · KIVO" };

/**
 * Redirects anyone who shouldn't be here (signed out, unverified, or already
 * has a workspace). It renders nothing, so the form doesn't wait for it; the
 * form's mutation is protected server-side by `authedProcedure` regardless.
 */
async function OnboardingGate() {
  await requireOnboarding();
  return null;
}

export default function Page() {
  return (
    <AppShell actions={<SignOutButton />}>
      {/* Same width as the auth pages: one column on phones, and wide enough
          from md up for the form and the brand panel to sit side by side. */}
      <div className="m-auto w-full max-w-sm md:max-w-4xl">
        <AuthFrame>
          <Suspense fallback={null}>
            <OnboardingGate />
          </Suspense>
          <OnboardingForm />
        </AuthFrame>
      </div>
    </AppShell>
  );
}
