import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { KIVO_FAVICON } from "@/components/landing/kivo-mark";
import { LandingMotion } from "@/components/landing/landing-motion";
import { SiteHeader } from "@/components/landing/site-header";
import { Stats } from "@/components/landing/stats";
import "./landing.css";

export const metadata: Metadata = {
  title: "Kivo — AI customer support that knows its limits",
  description:
    "Add a chat widget with one snippet. Kivo's AI agent answers only from your knowledge base and hands the conversation to you live when it isn't sure.",
  icons: { icon: KIVO_FAVICON },
};

// Hero background video. Supplied with the design brief; host it ourselves before launch.
const HERO_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260818_072341_50851634-bbc3-4c33-9acc-7647d4db44aa.mp4";

export default function HomePage() {
  return (
    <div
      className="kv-landing dark relative flex-1 overflow-x-hidden bg-(--bg) font-sans text-white"
      style={{ background: "#06121f", color: "#fff" }}
    >
      <GrainLayer />

      <div
        className="kv-hero-media pointer-events-none fixed inset-0"
        aria-hidden="true"
      >
        <video
          className="size-full object-cover"
          src={HERO_VIDEO}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />
        {/* Recolors the black-and-white footage light blue: keeps its light, swaps its hue. */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_35%,var(--palette-sky),var(--palette-ocean)_60%,#1d4a6e)] mix-blend-color" />
        <div className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_40%,rgb(56_189_248/0.18),transparent_70%)] mix-blend-screen" />
      </div>

      <div className="kv-page relative z-[1] grid min-h-dvh min-h-screen grid-rows-[auto_1fr_auto]">
        <SiteHeader />
        <Hero />
        <Stats />
      </div>

      <LandingMotion />
    </div>
  );
}

/** Film grain over everything, drawn with an inline SVG noise filter. */
function GrainLayer() {
  return (
    <svg
      className="pointer-events-none fixed inset-0 z-100 size-full opacity-[0.07] mix-blend-overlay"
      aria-hidden="true"
    >
      <filter id="kv-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves="3"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#kv-grain)" />
    </svg>
  );
}
