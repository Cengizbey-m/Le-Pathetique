"use client";

import { useEffect } from "react";
import { markEggFound } from "@/lib/storage";

const ORIGINAL = "LE PATHÉTIQUE — Reviews of Sad, Sad Food";
const CREEPY = "I'm watching you eat";
const IDLE_MS = 30_000;

export function TabTitleWatcher() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const reset = () => {
      if (timer) clearTimeout(timer);
      document.title = ORIGINAL;
      timer = setTimeout(() => {
        document.title = CREEPY;
        markEggFound("idle-30s");
      }, IDLE_MS);
    };

    reset();
    const events = ["mousemove", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));

    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
      document.title = ORIGINAL;
    };
  }, []);

  return null;
}
