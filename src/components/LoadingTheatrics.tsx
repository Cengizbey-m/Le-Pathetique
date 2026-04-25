"use client";

import { useEffect, useState } from "react";

const STAGES = [
  "Composing your verdict…",
  "Consulting the sommelier…",
  "Pretending to care…",
  "Sniffing the photograph…",
  "Drafting strongly worded letter…",
  "Polishing the typewriter…",
  "Sighing audibly in French…",
];

export function LoadingTheatrics() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(
      () => setI((x) => (x + 1) % STAGES.length),
      1400,
    );
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex flex-col items-center gap-4 py-10">
      <div
        aria-hidden
        className="h-3 w-48 overflow-hidden border-2 border-black"
      >
        <div className="bar h-full bg-black" />
      </div>
      <p className="font-serif text-lg italic">{STAGES[i]}</p>
    </div>
  );
}
