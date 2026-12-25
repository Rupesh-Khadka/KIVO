import type { Metadata } from "next";
import Link from "next/link";
import { KivoMark } from "@/components/landing/kivo-mark";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found · KIVO",
};

/**
 * Global 404. Renders for every unmatched URL and for `notFound()` calls.
 * The small chat echoes KIVO's promise: when it doesn't know, it says so.
 */
export default function NotFound() {
  return (
    <main className="bg-background text-foreground relative flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(60%_100%_at_50%_0%,var(--palette-mist),transparent)] opacity-60 dark:hidden"
      />

      <Link
        href="/"
        className="text-brand dark:text-foreground focus-visible:ring-ring/50 absolute top-6 left-6 flex items-center gap-2 rounded-md text-[15.5px] font-semibold tracking-[-0.03em] outline-none focus-visible:ring-3"
      >
        <KivoMark className="size-6" />
        KIVO
      </Link>

      <div className="relative flex w-full max-w-md flex-col items-center text-center">
        <p
          aria-hidden="true"
          className="bg-[linear-gradient(180deg,var(--palette-sky),var(--palette-ocean))] bg-clip-text text-[96px] leading-none font-semibold tracking-[-0.06em] text-transparent sm:text-[128px] dark:bg-[linear-gradient(180deg,var(--foreground),var(--muted-foreground))]"
        >
          404
        </p>

        <h1 className="mt-4 text-2xl font-medium tracking-[-0.03em]">
          This page doesn&apos;t exist
        </h1>
        <p className="text-muted-foreground mt-2 text-[15px] leading-relaxed">
          The link may be broken, or the page may have moved.
        </p>

        <div
          aria-hidden="true"
          className="mt-8 flex w-full flex-col gap-2.5 text-left text-sm"
        >
          <div className="bg-secondary max-w-[80%] self-end rounded-2xl rounded-br-md px-3.5 py-2.5">
            Where did this page go?
          </div>
          <div className="bg-card max-w-[80%] rounded-2xl rounded-bl-md border px-3.5 py-2.5 shadow-sm">
            I couldn&apos;t find it, so I won&apos;t guess.
            <span className="text-muted-foreground mt-1 block text-xs">
              Try one of the links below
            </span>
          </div>
        </div>

        <div className="mt-8 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button size="lg" nativeButton={false} render={<Link href="/" />}>
            Back to website
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href="/home" />}
          >
            Go to home
          </Button>
        </div>
      </div>
    </main>
  );
}
