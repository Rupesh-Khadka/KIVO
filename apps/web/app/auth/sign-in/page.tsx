import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/auth/auth-card";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { SignInForm } from "@/components/form/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in · KIVO" };

export default function Page({ searchParams }: PageProps<"/auth/sign-in">) {
  return (
    <>
      {/* Own boundary with no fallback: the session check (a network call
          for signed-out visitors) must not hold back the form. */}
      <Suspense fallback={null}>
        <RedirectIfSignedIn searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<AuthCardSkeleton />}>
        <SignInForm />
      </Suspense>
    </>
  );
}
