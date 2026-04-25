"use client";

import { useEffect, useState } from "react";
import { markEggFound } from "@/lib/storage";
import { playSecret } from "@/lib/sounds";

const PHRASE = "i love my food";
const BUFFER_MAX = 80;
const QUIET_RESET_MS = 4000;

/**
 * Listens to global keystrokes and to text typed into ANY input/textarea.
 * If the user manages to type "i love my food" anywhere on the page, a quiet
 * passive-aggressive modal appears. Used keys-only buffer (no DOM access).
 */
export function LoveDetector() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let buffer = "";
    let resetTimer: ReturnType<typeof setTimeout> | null = null;

    const reset = () => {
      buffer = "";
    };

    const handler = (e: KeyboardEvent) => {
      // Only printable single-char keys + space contribute to the buffer.
      const k = e.key;
      if (k === "Backspace") {
        buffer = buffer.slice(0, -1);
      } else if (k.length === 1) {
        buffer = (buffer + k.toLowerCase()).slice(-BUFFER_MAX);
      } else {
        return;
      }
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(reset, QUIET_RESET_MS);

      if (buffer.includes(PHRASE)) {
        buffer = "";
        if (markEggFound("love-my-food")) {
          playSecret();
        }
        setOpen(true);
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, []);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="max-w-sm border-2 border-black bg-[var(--paper)] px-6 py-7 text-center shadow-[8px_8px_0_0_#1a1a1a]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="font-serif text-2xl italic">…Are you sure?</p>
        <button
          onClick={() => setOpen(false)}
          className="mt-5 border-2 border-black bg-black px-4 py-2 text-xs uppercase tracking-widest text-[var(--paper)] hover:bg-[var(--ink-red)]"
        >
          Yes. I am sure.
        </button>
      </div>
    </div>
  );
}
