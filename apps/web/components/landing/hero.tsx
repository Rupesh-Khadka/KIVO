import Link from "next/link";
import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { SparkleIcon } from "./icons";

const delay = (d: string, extra?: CSSProperties) =>
  ({ "--d": d, ...extra }) as CSSProperties;

export function Hero() {
  return (
    <main
      id="top"
      className="flex min-h-0 items-end justify-center px-6 pt-2 pb-(--hero-gap) max-[900px]:px-5 max-[900px]:pt-5"
    >
      <div className="relative z-10 flex w-full max-w-(--copy-max) flex-col items-center text-center">
        <span
          className="kv-badge appear appear--pop mb-(--badge-mb) inline-flex items-center gap-2 rounded-[5px] border border-(--border) bg-[linear-gradient(90deg,var(--palette-ocean)_0%,var(--palette-navy)_55%,var(--palette-night)_100%)] px-[15px] py-[9px] text-(length:--badge) font-normal tracking-[-0.01em] text-(--palette-frost)"
          style={delay("0.22s")}
        >
          <SparkleIcon className="kv-badge-star text-brand-soft h-5 w-[18px] drop-shadow-[0_0_3px_var(--brand-glow)]" />
          AI customer support that knows its limits
        </span>

        <h1 className="kv-headline flex flex-col items-center text-(length:--h1) leading-[1.12] font-medium tracking-[-0.045em] text-white">
          <span className="block overflow-hidden px-[0.15em] pt-[0.06em] pb-[0.14em]">
            <span className="appear appear--mask block" style={delay("0.42s")}>
              An{" "}
              <em className="pr-[0.06em] font-semibold text-(--palette-mist) not-italic [text-shadow:0_0_18px_rgb(42_111_168/0.95),0_0_40px_rgb(6_18_31/0.85)]">
                AI agent
              </em>{" "}
              that knows
            </span>
          </span>
          <span className="block overflow-hidden px-[0.15em] pt-[0.06em] pb-[0.14em]">
            <span className="appear appear--mask block" style={delay("0.62s")}>
              when to call a human.
            </span>
          </span>
        </h1>

        <p
          className="appear appear--soft mt-(--lede-mt) max-w-(--lede-max) text-(length:--lede) leading-[1.55] font-normal tracking-[-0.015em] text-(--muted) [text-shadow:0_1px_14px_rgb(0_0_0/0.55)]"
          style={delay("0.82s", { animationDuration: "1.25s" })}
        >
          Paste one snippet. Kivo answers your visitors only from your own docs,
          and hands the chat to you, live, when it isn&apos;t sure.
        </p>

        <div className="mt-(--actions-mt) flex flex-wrap items-center justify-center gap-(--actions-gap) max-[560px]:w-full max-[560px]:flex-col">
          <Button
            variant="liquid"
            size="hero"
            nativeButton={false}
            render={<Link href="/auth/sign-up" />}
            className="kv-btn appear appear--btn max-[560px]:w-full"
            style={delay("0.96s")}
          >
            Start for free
          </Button>
          <Button
            variant="glass"
            size="hero"
            nativeButton={false}
            render={<a href="#how-it-works" />}
            className="kv-btn appear appear--side hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_0_24px_var(--brand-glow)] max-[560px]:w-full"
            style={delay("1.10s")}
          >
            See how handoff works
          </Button>
        </div>
      </div>
    </main>
  );
}
