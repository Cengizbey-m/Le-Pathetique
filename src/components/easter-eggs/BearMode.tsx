"use client";

import { useEffect, useState } from "react";
import { isBearUnlocked, markEggFound, unlockBear } from "@/lib/storage";
import { playGrowl, speak } from "@/lib/sounds";
import { announce } from "@/components/Announcer";

const BEAR_CURSOR_SVG = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><text y='24' font-size='24'>🐻</text></svg>`;

/**
 * 7 clicks on the masthead unlock Bear mode — adds a tiny bear cursor to the
 * whole page, plays a growl on first unlock, and exposes the Bear persona.
 */
export function BearMode({ clickCount }: { clickCount: number }) {
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (isBearUnlocked()) setUnlocked(true);
  }, []);

  useEffect(() => {
    if (clickCount >= 7 && !unlocked) {
      unlockBear();
      setUnlocked(true);
      if (markEggFound("logo-7")) {
        playGrowl();

        announce({
          text: "🐻 BEAR MODE",
          subtext: "Bear hungry. Where salmon.",
          variant: "bear",
          durationMs: 3500,
        });

        setTimeout(() => {
          speak("Bear mode unlocked.", {
            rate: 0.85,
            pitch: 0.55,
          });
        }, 600);
        setTimeout(() => {
          speak("Where is the salmon?", {
            rate: 0.85,
            pitch: 0.5,
          });
        }, 2200);
      }
    }
  }, [clickCount, unlocked]);

  // When unlocked, swap the page cursor to a tiny bear.
  useEffect(() => {
    if (!unlocked || typeof document === "undefined") return;
    const prev = document.body.style.cursor;
    document.body.style.cursor = `url("${BEAR_CURSOR_SVG}") 4 4, auto`;
    return () => {
      document.body.style.cursor = prev;
    };
  }, [unlocked]);

  if (!unlocked) return null;

  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        fontSize: "2rem",
        pointerEvents: "none",
        zIndex: 50,
        animation: "bear-bounce 1.4s ease-in-out infinite",
      }}
    >
      🐻
    </div>
  );
}
