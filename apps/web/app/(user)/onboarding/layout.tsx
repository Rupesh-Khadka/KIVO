import { AppShell } from "@/components/app/app-shell";
import { SignOutButton } from "@/components/app/sign-out-button";

/** Onboarding runs before a workspace exists, so it has no admin sidebar. */
export default function OnboardingLayout({
  children,
}: LayoutProps<"/onboarding">) {
  return <AppShell actions={<SignOutButton />}>{children}</AppShell>;
}
