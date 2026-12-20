"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { KivoMark } from "@/components/landing/kivo-mark";

/**
 * The form column of an auth page: logo, heading, form and footer. It renders
 * inside `AuthFrame`, which owns the card and the brand panel, so switching
 * pages or views only swaps this column.
 *
 * `focusTitle` moves focus to the heading on mount, for views that replace
 * the form in place (e.g. "Check your email"), so screen readers announce it.
 */
export function AuthCard({
  title,
  description,
  footer,
  focusTitle = false,
  children,
}: {
  title: string;
  description?: ReactNode;
  footer?: ReactNode;
  focusTitle?: boolean;
  children: ReactNode;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (focusTitle) titleRef.current?.focus();
  }, [focusTitle]);

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <Link
          href="/"
          aria-label="KIVO home"
          className="focus-visible:ring-ring/50 rounded-md outline-none focus-visible:ring-3"
        >
          <KivoMark className="text-primary size-7" />
        </Link>
        <div className="flex flex-col gap-1">
          <h1
            ref={titleRef}
            tabIndex={-1}
            className="text-2xl font-semibold tracking-tight outline-none"
          >
            {title}
          </h1>
          {description ? (
            <p className="text-muted-foreground text-sm text-balance">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {children}
      {footer ? (
        <div className="text-muted-foreground flex flex-col items-center gap-1 text-center text-sm">
          {footer}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Loading placeholder for the form column, used as the Suspense fallback
 * inside `AuthFrame` (the brand panel stays rendered while it shows).
 */
export function AuthCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex min-h-[30rem] flex-col gap-4 p-6 md:p-8"
    >
      <div className="bg-muted mx-auto size-7 animate-pulse rounded-md" />
      <div className="bg-muted mx-auto h-7 w-40 animate-pulse rounded-md" />
      <div className="bg-muted mt-4 h-9 animate-pulse rounded-lg" />
      <div className="bg-muted h-9 animate-pulse rounded-lg" />
      <div className="bg-muted h-9 animate-pulse rounded-lg" />
    </div>
  );
}
