"use client";

import { useEffect, useRef, useState } from "react";
import { todayEdition } from "@/lib/headlines";
import { ALL_EGGS, getEggsFound, markEggFound } from "@/lib/storage";
import { playKaching, playSecret } from "@/lib/sounds";
import { BearMode } from "./easter-eggs/BearMode";
import { OffMenuPanel } from "./easter-eggs/OffMenuPanel";

const LONG_PRESS_MS = 700;

export function NewspaperMasthead() {
  const [logoClicks, setLogoClicks] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [offMenuOpen, setOffMenuOpen] = useState(false);
  const [eggCount, setEggCount] = useState(0);
  const pressRef = useRef<{
    timer: ReturnType<typeof setTimeout> | null;
    fired: boolean;
  }>({ timer: null, fired: false });

  useEffect(() => {
    setEggCount(getEggsFound().length);
    const t = setInterval(() => setEggCount(getEggsFound().length), 1500);
    return () => clearInterval(t);
  }, []);

  const onSubscribe = () => {
    setSubscribed(true);
    markEggFound("subscribe");
    playKaching();
  };

  const startPress = () => {
    pressRef.current.fired = false;
    pressRef.current.timer = setTimeout(() => {
      pressRef.current.fired = true;
      markEggFound("long-press");
      playSecret();
      setOffMenuOpen(true);
    }, LONG_PRESS_MS);
  };
  const endPress = () => {
    if (pressRef.current.timer) clearTimeout(pressRef.current.timer);
    pressRef.current.timer = null;
  };

  const onLogoClick = () => {
    if (pressRef.current.fired) {
      pressRef.current.fired = false;
      return;
    }
    setLogoClicks((c) => c + 1);
  };

  return (
    <header className="border-b-4 border-double border-black pb-4 pt-6">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-black/70">
        <span>{todayEdition()}</span>
        <span className="hidden sm:inline">
          Vol. I — N° 1 — Prix: votre dignité
        </span>
        <span className="sm:hidden">Vol. I — N° 1</span>
      </div>

      <h1
        onClick={onLogoClick}
        onMouseDown={startPress}
        onMouseUp={endPress}
        onMouseLeave={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        onContextMenu={(e) => e.preventDefault()}
        className="mt-3 cursor-pointer select-none text-center font-serif text-6xl font-black tracking-tight md:text-8xl"
        style={{ fontFamily: "var(--font-serif)" }}
        title={
          logoClicks >= 1
            ? `(${logoClicks}/7) — long-press for off-menu`
            : "long-press for the off-menu"
        }
      >
        Le Pathétique
      </h1>

      <p className="mt-1 text-center font-serif text-sm italic text-black/70">
        “Reviews of sad, sad food.”
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em]">
        <button
          onClick={onSubscribe}
          className="border-2 border-black px-3 py-1 hover:bg-black hover:text-[var(--paper)]"
        >
          {subscribed ? "Re-subscribe" : "Subscribe"}
        </button>
        {subscribed && (
          <span className="text-black/70">
            You are subscriber #1. (You are also the only one.)
          </span>
        )}
        <button
          onClick={() => setOffMenuOpen(true)}
          className="border border-black/40 px-2 py-0.5 text-black/60 hover:bg-black hover:text-[var(--paper)]"
          aria-label="Open off-menu"
        >
          Eggs · {eggCount}/{ALL_EGGS.length}
        </button>
      </div>

      <BearMode clickCount={logoClicks} />
      <OffMenuPanel open={offMenuOpen} onClose={() => setOffMenuOpen(false)} />
    </header>
  );
}
