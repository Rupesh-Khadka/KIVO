"use client";

import { useEffect } from "react";

/**
 * Settles each `.appear` element once its entrance animation ends, and
 * forces everything visible if animations never start (e.g. a background tab).
 */
export function LandingMotion() {
  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".kv-landing .appear, .kv-hero-media",
      ),
    );
    const settle = (el: HTMLElement) => el.classList.add("is-in");
    const handlers = targets.map((el) => {
      const onEnd = (e: AnimationEvent) => {
        if (e.target === el) settle(el);
      };
      el.addEventListener("animationend", onEnd);
      return () => el.removeEventListener("animationend", onEnd);
    });

    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const animating = targets.some((el) =>
          el
            .getAnimations()
            .some(
              (a) => a.playState === "running" || a.playState === "finished",
            ),
        );
        if (!animating) targets.forEach(settle);
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      handlers.forEach((off) => off());
    };
  }, []);

  return null;
}
