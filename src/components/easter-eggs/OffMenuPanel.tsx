"use client";

import { useEffect, useState } from "react";
import {
  ALL_EGGS,
  clearHistory,
  getEggsFound,
  loadHistory,
  type EggId,
} from "@/lib/storage";
import { PERSONAS } from "@/lib/personas";
import type { Critique } from "@/types";

const EGG_LABELS: Record<EggId, string> = {
  konami: "Konami: ↑↑↓↓←→←→BA",
  michelin: "A real Michelin dish was rejected",
  money: "Tried to bribe the critic",
  "love-my-food": 'You typed "I love my food"',
  "logo-7": "Tapped the masthead seven times",
  "three-sad": "Three sad lunches in a row",
  banana: "Submitted a banana",
  pizza: "Submitted a pizza (predictable)",
  "long-press": "Long-pressed the title",
  wall: "Photographed nothing",
  person: "Submitted a person",
  "idle-30s": 'Tab title became "I\'m watching you eat"',
  subscribe: "Subscribed to Le Pathétique",
};

export function OffMenuPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [history, setHistory] = useState<Critique[]>([]);
  const [eggs, setEggs] = useState<EggId[]>([]);

  useEffect(() => {
    if (!open) return;
    setHistory(loadHistory());
    setEggs(getEggsFound());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const total = ALL_EGGS.length;
  const found = eggs.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Off-menu Critiques"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-10"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl border-2 border-black bg-[var(--paper)] p-6 shadow-[10px_10px_0_0_#1a1a1a]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-baseline justify-between border-b-2 border-double border-black pb-3">
          <div>
            <p className="font-serif text-[10px] uppercase tracking-[0.3em] text-black/60">
              Off-menu — patrons only
            </p>
            <h2 className="mt-1 font-serif text-3xl uppercase tracking-tight md:text-4xl">
              Critiques de la Maison
            </h2>
          </div>
          <button
            onClick={onClose}
            className="border-2 border-black bg-black px-3 py-1 text-[10px] uppercase tracking-widest text-[var(--paper)] hover:bg-[var(--ink-red)]"
          >
            Close
          </button>
        </header>

        <section className="mt-5">
          <h3 className="font-serif text-lg uppercase tracking-wider">
            Easter eggs · {found} / {total}
          </h3>
          <ul className="mt-2 grid gap-1 text-sm md:grid-cols-2">
            {ALL_EGGS.map((id) => {
              const got = eggs.includes(id);
              return (
                <li
                  key={id}
                  className={`flex items-baseline justify-between border-b border-black/15 py-1 ${
                    got ? "" : "text-black/40"
                  }`}
                >
                  <span className="font-serif">
                    {got ? "★" : "·"} {EGG_LABELS[id]}
                  </span>
                  <span className="font-serif text-[10px] uppercase tracking-widest">
                    {got ? "found" : "?"}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="mt-6">
          <div className="flex items-baseline justify-between">
            <h3 className="font-serif text-lg uppercase tracking-wider">
              Past verdicts · {history.length}
            </h3>
            {history.length > 0 && (
              <button
                onClick={() => {
                  clearHistory();
                  setHistory([]);
                }}
                className="border border-black/40 px-2 py-0.5 text-[10px] uppercase tracking-widest text-black/60 hover:bg-black/5"
              >
                Wipe ledger
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="mt-2 font-serif italic text-black/60">
              No past tragedies recorded. Yet.
            </p>
          ) : (
            <ul className="mt-2 space-y-3">
              {history.slice(0, 8).map((c) => {
                const persona = PERSONAS[c.persona]?.name ?? c.persona;
                const date = new Date(c.createdAt).toLocaleString();
                return (
                  <li
                    key={c.id}
                    className="border border-black/30 bg-white/40 p-3"
                  >
                    <div className="flex items-baseline justify-between font-serif text-[10px] uppercase tracking-widest text-black/60">
                      <span>{persona}</span>
                      <span>{date}</span>
                    </div>
                    <p className="mt-1 font-serif text-sm italic">
                      {c.detectedFood}
                    </p>
                    <p className="mt-1 font-serif text-sm">
                      {c.verdict.length > 220
                        ? c.verdict.slice(0, 220) + "…"
                        : c.verdict}
                    </p>
                    <p className="mt-1 font-serif text-[10px] uppercase tracking-widest text-black/60">
                      {c.rating} / 5
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
