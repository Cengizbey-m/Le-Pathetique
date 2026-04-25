"use client";

import { useEffect, useState } from "react";

export type AnnouncementVariant = "ragebot" | "bear" | "default";

export type Announcement = {
  text: string;
  subtext?: string;
  variant?: AnnouncementVariant;
  durationMs?: number;
};

let externalShow: ((a: Announcement) => void) | null = null;

/**
 * Imperative API — call from anywhere on the client and a big, readable
 * banner pops in for a few seconds. Independent of SpeechSynthesis so the
 * audience reads the joke even if the OS voice is garbled.
 */
export function announce(a: Announcement) {
  externalShow?.(a);
}

export function Announcer() {
  const [active, setActive] = useState<Announcement | null>(null);

  useEffect(() => {
    externalShow = (a: Announcement) => {
      setActive(a);
      const ms = a.durationMs ?? 3200;
      window.setTimeout(() => {
        setActive((curr) => (curr === a ? null : curr));
      }, ms);
    };
    return () => {
      externalShow = null;
    };
  }, []);

  if (!active) return null;

  const variant = active.variant ?? "default";
  const palette: Record<AnnouncementVariant, { bg: string; ink: string }> = {
    ragebot: { bg: "var(--ink-red)", ink: "var(--paper)" },
    bear: { bg: "#3a2412", ink: "#ffe7a0" },
    default: { bg: "var(--ink)", ink: "var(--paper)" },
  };
  const c = palette[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center px-4"
    >
      <div
        className="announcer-card pointer-events-auto max-w-3xl border-4 border-black px-8 py-6 text-center shadow-[14px_14px_0_0_#1a1a1a]"
        style={{
          background: c.bg,
          color: c.ink,
        }}
      >
        <p
          className="font-serif text-3xl font-black uppercase leading-tight tracking-wider md:text-5xl"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {active.text}
        </p>
        {active.subtext && (
          <p className="mt-3 font-serif text-sm uppercase tracking-[0.3em] opacity-90 md:text-base">
            {active.subtext}
          </p>
        )}
      </div>
    </div>
  );
}
