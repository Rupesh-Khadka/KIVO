import type { Metadata } from "next";
import { OnboardingForm } from "@/components/form/auth/onboarding-form";
import { AuthFrame } from "@/components/auth/auth-frame";

export const metadata: Metadata = { title: "Name your business · KIVO" };

/**
 * Who may be here is settled by the `(user)` layout (signed in,
 * verified, no workspace yet); the form's mutation is protected by
 * `authedProcedure` regardless.
 */
export default function Page() {
  // Same width as the auth pages: one column on phones, and wide enough
  // from md up for the form and the brand panel to sit side by side.
  return (
    <div className="m-auto w-full max-w-sm md:max-w-4xl">
      <AuthFrame>
        <OnboardingForm />
      </AuthFrame>
    </div>
  );
}
