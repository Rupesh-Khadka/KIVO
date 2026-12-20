"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { KivoMark } from "./kivo-mark";

// Anchors for sections that don't exist yet: the page is one viewport for now.
const NAV_LINKS = [
  {
    label: "How it works",
    href: "#how-it-works",
    appear: "appear--scale",
    d: "0.16s",
  },
  {
    label: "Knowledge base",
    href: "#knowledge-base",
    appear: "appear--soft",
    d: "0.28s",
  },
  {
    label: "Human handoff",
    href: "#handoff",
    appear: "appear--scale",
    d: "0.40s",
  },
  { label: "FAQs", href: "#faqs", appear: "appear--soft", d: "0.52s" },
] as const;

const delay = (d: string) => ({ "--d": d }) as CSSProperties;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const desktop = window.matchMedia("(min-width: 901px)");
    const onResize = () => desktop.matches && close();
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
    };
  }, [close]);

  return (
    <>
      <div
        className="kv-backdrop hidden backdrop-blur-[24px]"
        aria-hidden="true"
        onClick={close}
      />
      <header className="relative z-50 grid grid-cols-[1fr_auto_1fr] items-center px-(--header-x) pt-(--header-y) pb-2.5 max-[900px]:grid-cols-[1fr_auto_auto] max-[900px]:gap-2 max-[900px]:pt-[max(var(--header-y),env(safe-area-inset-top))]">
        <Link
          href="#top"
          aria-label="Kivo"
          className="appear appear--scale relative z-80 inline-flex items-center gap-[9px] justify-self-start text-(length:--logo) font-semibold tracking-[-0.03em] text-white"
          style={delay("0.08s")}
        >
          <KivoMark className="size-(--logo-mark)" />
          <span>Kivo</span>
        </Link>

        <nav
          id="site-nav"
          aria-label="Primary"
          className="kv-nav flex items-center gap-(--nav-gap) justify-self-center"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={close}
              className={cn(
                "liquid-metal appear inline-flex h-(--nav-h) items-center rounded-[7px] px-(--nav-px) text-(length:--nav) font-normal tracking-[-0.01em] whitespace-nowrap",
                link.appear,
              )}
              style={delay(link.d)}
            >
              <span className="relative">{link.label}</span>
            </a>
          ))}
        </nav>

        <Button
          variant="liquid"
          size="marketing"
          nativeButton={false}
          render={<Link href="/auth/sign-up" />}
          className="kv-btn appear appear--scale relative z-80 justify-self-end"
          style={delay("0.34s")}
        >
          Start for free
        </Button>

        <button
          type="button"
          className="kv-burger appear appear--scale relative z-80 hidden size-[42px] place-items-center rounded-md border border-(--border) bg-[rgb(8_8_8/0.55)] transition-colors hover:border-white/30 hover:bg-white/5 max-[900px]:grid"
          style={delay("0.34s")}
          aria-controls="site-nav"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="flex flex-col gap-[5px]">
            <span className="kv-burger-bar block h-[1.5px] w-4 rounded-[1px] bg-white" />
            <span className="kv-burger-bar block h-[1.5px] w-4 rounded-[1px] bg-white" />
            <span className="kv-burger-bar block h-[1.5px] w-4 rounded-[1px] bg-white" />
          </span>
        </button>
      </header>
    </>
  );
}
