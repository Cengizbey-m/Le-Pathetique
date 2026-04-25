"use client";

import { useEffect, useState } from "react";
import { PERSONAS } from "@/lib/personas";
import type { PersonaId } from "@/types";
import { isBearUnlocked, isRagebotUnlocked } from "@/lib/storage";

const ICONS: Record<PersonaId, string> = {
  pathetique: "🥖",
  ragebot: "🔥",
  mom: "🥲",
  influencer: "✨",
  philosopher: "📖",
  bear: "🐻",
};

export function PersonaSelector({
  value,
  onChange,
  unlockSignal,
}: {
  value: PersonaId;
  onChange: (p: PersonaId) => void;
  unlockSignal?: number;
}) {
  const [bearOk, setBearOk] = useState(false);
  const [ragebotOk, setRagebotOk] = useState(false);

  useEffect(() => {
    setBearOk(isBearUnlocked());
    setRagebotOk(isRagebotUnlocked());
  }, [unlockSignal]);

  const list = Object.values(PERSONAS).filter((p) => {
    if (p.id === "bear") return bearOk;
    if (p.id === "ragebot") return ragebotOk;
    return true;
  });

  return (
    <fieldset className="border-2 border-black p-4">
      <legend className="px-2 font-serif text-xs uppercase tracking-widest">
        Select your critic
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {list.map((p) => {
          const active = p.id === value;
          return (
            <button
              key={p.id}
              onClick={() => onChange(p.id)}
              className={`group flex h-full min-h-[6.5rem] flex-col border-2 border-black px-3 py-2 text-left text-xs transition ${
                active
                  ? "bg-black text-[var(--paper)]"
                  : "bg-[var(--paper)] hover:-translate-y-0.5 hover:bg-black/5"
              }`}
            >
              <div className="flex items-center gap-2">
                <span aria-hidden className="text-xl leading-none">
                  {ICONS[p.id]}
                </span>
                <span className="font-serif text-[13px] font-bold uppercase leading-tight tracking-wider break-words">
                  {p.name}
                </span>
              </div>
              <div className="mt-2 text-[10px] italic leading-snug opacity-80">
                {p.tagline}
              </div>
            </button>
          );
        })}
      </div>
      {!ragebotOk && (
        <p className="mt-3 font-serif text-[10px] uppercase tracking-widest opacity-60">
          ↑ ↑ ↓ ↓ ← → ← → b a — to unlock something extra
        </p>
      )}
    </fieldset>
  );
}
