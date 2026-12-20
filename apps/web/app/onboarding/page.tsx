import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/app/app-shell";
import { OnboardingForm } from "@/components/app/onboarding-form";
import { SignOutButton } from "@/components/app/sign-out-button";
import { AuthCardSkeleton } from "@/components/auth/auth-card";
import { AuthFrame } from "@/components/auth/auth-frame";
import { requireOnboarding } from "@/lib/auth/gate";

export const metadata: Metadata = { title: "Name your business · KIVO" };

async function OnboardingGate() {
  await requireOnboarding();
  return <OnboardingForm />;
}

export default function Page() {
  return (
    <AppShell actions={<SignOutButton />}>
      <div className="mx-auto w-full max-w-sm sm:mt-16">
        <AuthFrame>
          <Suspense fallback={<AuthCardSkeleton />}>
            <OnboardingGate />
          </Suspense>
        </AuthFrame>
      </div>
    </AppShell>
  );
}
