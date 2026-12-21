import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/auth/auth-card";
import { ForgotPasswordForm } from "@/components/form/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password · KIVO" };

export default function Page() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
