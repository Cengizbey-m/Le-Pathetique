"use client";

import { useEffect } from "react";
import {
  isRagebotUnlocked,
  markEggFound,
  unlockRagebot,
} from "@/lib/storage";
import { playKlaxon, speak } from "@/lib/sounds";
import { announce } from "@/components/Announcer";

const SEQUENCE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

export function KonamiCode({ onUnlock }: { onUnlock: () => void }) {
  useEffect(() => {
    let progress = 0;
    const handler = (e: KeyboardEvent) => {
      const expected = SEQUENCE[progress];
      const got = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (got === expected) {
        progress += 1;
        if (progress === SEQUENCE.length) {
          progress = 0;
          if (!isRagebotUnlocked()) unlockRagebot();
          markEggFound("konami");
          playKlaxon();

          // Visible banner — works regardless of TTS.
          announce({
            text: "GORDON RAGEBOT MODE ENGAGED",
            subtext: "Wake up, you donkey.",
            variant: "ragebot",
            durationMs: 3500,
          });

          // Slower + slightly lower pitch for clarity on Windows defaults.
          // Two short utterances are easier to parse than one long one.
          setTimeout(() => {
            speak("Gordon Ragebot mode engaged.", {
              rate: 0.9,
              pitch: 0.8,
              volume: 1,
              voiceHint: "en-gb",
            });
          }, 750);
          setTimeout(() => {
            speak("Wake up, you donkey!", {
              rate: 0.95,
              pitch: 0.7,
              volume: 1,
              voiceHint: "en-gb",
            });
          }, 2300);

          onUnlock();
        }
      } else {
        progress = got === SEQUENCE[0] ? 1 : 0;
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onUnlock]);

  return null;
}
