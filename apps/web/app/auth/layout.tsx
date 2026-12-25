import { AuthFrame } from "@/components/auth/auth-frame";

/**
 * Owner auth pages: the shadcn `login-04` page frame (muted, centered). The
 * card and brand panel live here so they stay mounted across auth pages; each
 * page renders only its form column.
 */
export default function AuthLayout({ children }: LayoutProps<"/auth">) {
  return (
    <div className="bg-muted text-foreground dark:bg-background flex min-h-svh flex-1 flex-col items-center justify-center p-4 sm:p-6 md:p-10">
      <main className="w-full max-w-sm md:max-w-4xl">
        <AuthFrame>{children}</AuthFrame>
      </main>
    </div>
  );
}
