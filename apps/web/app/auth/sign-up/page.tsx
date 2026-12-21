import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCardSkeleton } from "@/components/auth/auth-card";
import { RedirectIfSignedIn } from "@/components/auth/redirect-if-signed-in";
import { SignUpForm } from "@/components/form/auth/sign-up-form";

export const metadata: Metadata = { title: "Create your account · KIVO" };

export default function Page({ searchParams }: PageProps<"/auth/sign-up">) {
  return (
    <>
      {/* Own boundary with no fallback: the session check (a network call
          for signed-out visitors) must not hold back the form. */}
      <Suspense fallback={null}>
        <RedirectIfSignedIn searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<AuthCardSkeleton />}>
        <SignUpForm />
      </Suspense>
    </>
  );
}
