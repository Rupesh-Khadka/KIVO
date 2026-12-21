import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/auth/auth-card";
import { VerifyEmailForm } from "@/components/form/auth/verify-email-form";

export const metadata: Metadata = { title: "Verify your email · KIVO" };

export default function Page() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <VerifyEmailForm />
    </Suspense>
  );
}
