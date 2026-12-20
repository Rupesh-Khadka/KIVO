import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/auth/auth-card";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Create your account · KIVO" };

export default function Page({ searchParams }: PageProps<"/auth/sign-up">) {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <RedirectIfSignedIn searchParams={searchParams} />
      <SignUpForm />
    </Suspense>
  );
}
