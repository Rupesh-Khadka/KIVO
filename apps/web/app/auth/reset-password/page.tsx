import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/form/auth/reset-password-form";

export const metadata: Metadata = { title: "Set a new password · KIVO" };

export default function Page() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
