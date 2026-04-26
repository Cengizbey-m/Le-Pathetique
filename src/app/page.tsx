"use client";

import { useEffect, useState } from "react";
import { NewspaperMasthead } from "@/components/NewspaperMasthead";
import { HeadlineMarquee } from "@/components/HeadlineMarquee";
import { CameraCapture } from "@/components/CameraCapture";
import { PersonaSelector } from "@/components/PersonaSelector";
import { LoadingTheatrics } from "@/components/LoadingTheatrics";
import { CritiqueDisplay } from "@/components/CritiqueDisplay";
import { KonamiCode } from "@/components/easter-eggs/KonamiCode";
import { TabTitleWatcher } from "@/components/easter-eggs/TabTitleWatcher";
import { ConcernedFriend } from "@/components/easter-eggs/ConcernedFriend";
import { LoveDetector } from "@/components/easter-eggs/LoveDetector";
import { Announcer } from "@/components/Announcer";
import type { AnalyzeResponse, Critique, PersonaId, SpecialCase } from "@/types";
import { DEFAULT_PERSONA } from "@/lib/personas";
import { markEggFound, saveCritique } from "@/lib/storage";
import { playShutter } from "@/lib/sounds";

const SPECIAL_TO_EGG: Record<NonNullable<SpecialCase>, Parameters<typeof markEggFound>[0]> =
  {
    banana: "banana",
    pizza: "pizza",
    michelin: "michelin",
    money: "money",
    person: "person",
    wall: "wall",
  };

export default function Page() {
  const [persona, setPersona] = useState<PersonaId>(DEFAULT_PERSONA);
  const [pending, setPending] = useState(false);
  const [critique, setCritique] = useState<Critique | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [unlockSignal, setUnlockSignal] = useState(0);
  const [ragebotActive, setRagebotActive] = useState(false);
  const [konamiFlash, setKonamiFlash] = useState(false);
  const [count, setCount] = useState(0);

  const onCapture = async (dataUrl: string) => {
    playShutter();
    setError(null);
    setCritique(null);
    setPending(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: dataUrl, persona }),
      });
      const data = (await res.json()) as AnalyzeResponse;
      if (!data.ok) {
        setError(data.error);
      } else {
        setCritique(data.critique);
        saveCritique(data.critique);
        setCount((c) => c + 1);
        if (data.critique.specialCase) {
          markEggFound(SPECIAL_TO_EGG[data.critique.specialCase]);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error.");
    } finally {
      setPending(false);
    }
  };

  // Trigger one-time tilt animation when critique lands
  useEffect(() => {
    if (!critique) return;
    document.documentElement.classList.add("verdict-drop");
    const t = setTimeout(
      () => document.documentElement.classList.remove("verdict-drop"),
      700,
    );
    return () => clearTimeout(t);
  }, [critique]);

  return (
    <div className={ragebotActive ? "ragebot-mode" : ""}>
      <KonamiCode
        onUnlock={() => {
          setUnlockSignal((s) => s + 1);
          setRagebotActive(true);
          setKonamiFlash(true);
          setTimeout(() => setRagebotActive(false), 4000);
          setTimeout(() => setKonamiFlash(false), 1400);
        }}
      />
      <TabTitleWatcher />
      <ConcernedFriend critiqueCount={count} />
      <LoveDetector />
      <Announcer />
      {konamiFlash && <div className="konami-flash" aria-hidden />}

      <div className="breaking-ribbon py-1 text-center text-[10px] uppercase no-print">
        Breaking · Le Pathétique · break the norm · BearHacks 2026
      </div>

      <main className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <div className="no-print">
          <NewspaperMasthead />
          <HeadlineMarquee />

          <div className="mt-8 space-y-6">
            <PersonaSelector
              value={persona}
              onChange={setPersona}
              unlockSignal={unlockSignal}
            />
            <CameraCapture onCapture={onCapture} disabled={pending} />
          </div>
        </div>

        <section className="mt-10">
          {pending && <LoadingTheatrics />}
          {error && !pending && (
            <div
              role="alert"
              className="border-2 border-[var(--ink-red)] bg-[var(--paper)] p-4 font-serif text-[var(--ink-red)]"
            >
              <p className="text-xs uppercase tracking-widest">Erratum</p>
              <p className="mt-1">{error}</p>
            </div>
          )}
          {critique && !pending && <CritiqueDisplay critique={critique} />}
          {!critique && !pending && !error && (
            <div className="mt-6 border-y border-black/30 py-10 text-center font-serif italic text-black/60 no-print">
              No tragedy submitted. The presses await.
            </div>
          )}
        </section>

        <footer className="mt-16 border-t-2 border-black pt-4 text-center font-serif text-[10px] uppercase tracking-[0.3em] text-black/60 no-print">
          Le Pathétique · BearHacks 2026 · &ldquo;Break the Norm&rdquo;
        </footer>
      </main>
    </div>
  );
}
