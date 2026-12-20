"use client";

import { useCallback, useEffect, useState } from "react";

/** Seconds-left countdown used to throttle "send a new code" buttons. */
export function useCooldown(seconds = 30) {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((value) => value - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const start = useCallback(() => setLeft(seconds), [seconds]);
  return { left, active: left > 0, start };
}
