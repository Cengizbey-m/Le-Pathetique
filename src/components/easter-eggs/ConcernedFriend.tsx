"use client";

import { useEffect, useState } from "react";
import { markEggFound } from "@/lib/storage";
import { playSecret } from "@/lib/sounds";

/**
 * After 3 critiques in one session, an "intervention" modal asks if you're okay.
 */
export function ConcernedFriend({ critiqueCount }: { critiqueCount: number }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!shown && critiqueCount >= 3) {
      setOpen(true);
      setShown(true);
      if (markEggFound("three-sad")) playSecret();
    }
  }, [critiqueCount, shown]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="A concerned message"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="max-w-md border-2 border-black bg-[var(--paper)] px-6 py-7 shadow-[8px_8px_0_0_#1a1a1a]"
        style={{ fontFamily: "var(--font-serif)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif text-2xl uppercase tracking-wide">
          A note from the editor
        </h3>
        <p className="mt-3 leading-relaxed">
          That is your third sad meal in a row. Are you alright? You can{" "}
          <em>cook</em> something. With your hands. We will wait.
        </p>
        <button
          onClick={() => setOpen(false)}
          className="mt-5 border-2 border-black bg-black px-4 py-2 text-sm uppercase tracking-widest text-[var(--paper)] hover:bg-[var(--ink-red)]"
        >
          I am fine, thank you
        </button>
      </div>
    </div>
  );
}
