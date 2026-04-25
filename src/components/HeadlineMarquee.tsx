"use client";

import { useEffect, useState } from "react";
import { pickHeadlines } from "@/lib/headlines";

export function HeadlineMarquee() {
  const [headlines, setHeadlines] = useState<string[]>([]);

  useEffect(() => {
    setHeadlines(pickHeadlines(8));
  }, []);

  if (headlines.length === 0) return null;

  // Duplicate so the loop is seamless.
  const stream = [...headlines, ...headlines];

  return (
    <div
      className="overflow-hidden border-y-2 border-black bg-[var(--paper)] py-2"
      aria-label="absurd newspaper headlines"
    >
      <div className="marquee whitespace-nowrap font-serif text-sm uppercase tracking-wider">
        {stream.map((h, i) => (
          <span key={i} className="mx-8">
            ❖ {h}
          </span>
        ))}
      </div>
    </div>
  );
}
