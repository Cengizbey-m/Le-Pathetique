"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { Critique } from "@/types";
import { PERSONAS } from "@/lib/personas";
import { PolaroidPhoto } from "./PolaroidPhoto";
import { SadStarRating } from "./SadStarRating";
import { playChime } from "@/lib/sounds";

export function CritiqueDisplay({ critique }: { critique: Critique }) {
  const persona = PERSONAS[critique.persona];
  const [audioState, setAudioState] = useState<
    "idle" | "loading" | "playing" | "error"
  >("idle");
  const [audioError, setAudioError] = useState<string | null>(null);
  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioState("idle");
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stopAudio();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [critique.id]);

  const toggleSpeak = async () => {
    if (audioState === "playing") {
      stopAudio();
      return;
    }
    if (audioState === "loading") return;

    setAudioState("loading");
    setAudioError(null);
    setAudioNote(null);
    try {
      const res = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: critique.verdict,
          voiceId: persona.voiceId,
        }),
      });
      if (!res.ok) {
        let msg = `HTTP ${res.status}`;
        try {
          const j = (await res.json()) as { error?: string };
          if (j?.error) msg = j.error;
        } catch {
          /* not JSON */
        }
        setAudioError(msg);
        setAudioState("error");
        return;
      }
      const fallback = res.headers.get("X-Fallback-Reason");
      const usedVoice = res.headers.get("X-Used-Voice");
      if (fallback && usedVoice) {
        setAudioNote(`Fallback voice (${usedVoice.slice(0, 6)}…)`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audioUrlRef.current = url;
      audio.onended = () => stopAudio();
      audio.onerror = () => {
        setAudioError("Browser refused the audio blob.");
        setAudioState("error");
      };
      await audio.play();
      setAudioState("playing");
    } catch (e) {
      setAudioError(e instanceof Error ? e.message : "Network error.");
      setAudioState("error");
    }
  };

  const onCopy = async () => {
    const text = `${persona.name} reviewing "${critique.detectedFood}":\n\n${critique.verdict}\n\nLe Chef's Redemption: ${critique.redemption}\n\n— ${critique.rating}/5 — Le Pathétique`;
    try {
      await navigator.clipboard.writeText(text);
      playChime();
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignored */
    }
  };

  const onPrint = () => {
    window.print();
  };

  return (
    <motion.article
      initial={{ opacity: 0, rotate: -1 }}
      animate={{ opacity: 1, rotate: 0 }}
      transition={{ duration: 0.5 }}
      className="grid gap-8 md:grid-cols-[minmax(0,360px)_1fr]"
    >
      <div className="space-y-4">
        <PolaroidPhoto
          src={critique.imageDataUrl}
          caption={critique.detectedFood}
        />
        <SadStarRating rating={critique.rating} />
        <div className="space-y-2 no-print">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={toggleSpeak}
              disabled={audioState === "loading"}
              className="border-2 border-black bg-black px-4 py-2 text-xs uppercase tracking-widest text-[var(--paper)] disabled:opacity-50 hover:bg-[var(--ink-red)]"
            >
              {audioState === "loading"
                ? "Clearing throat…"
                : audioState === "playing"
                  ? "⏹ Stop reading"
                  : audioState === "error"
                    ? "↻ Retry voice"
                    : "🔊 Read aloud"}
            </button>
            <button
              onClick={onCopy}
              className="border-2 border-black bg-[var(--paper)] px-3 py-2 text-xs uppercase tracking-widest hover:bg-black hover:text-[var(--paper)]"
            >
              {copied ? "Copied" : "📋 Copy"}
            </button>
            <button
              onClick={onPrint}
              className="border-2 border-black bg-[var(--paper)] px-3 py-2 text-xs uppercase tracking-widest hover:bg-black hover:text-[var(--paper)]"
            >
              🖨 Print
            </button>
          </div>
          {audioState === "error" && audioError && (
            <p className="text-center font-mono text-[10px] leading-snug text-[var(--ink-red)]">
              {audioError}
            </p>
          )}
          {audioNote && audioState !== "error" && (
            <p className="text-center font-serif text-[10px] uppercase tracking-widest text-black/60">
              {audioNote}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {critique.specialCase && (
          <div className="border-y-2 border-black bg-[var(--ink-red)] px-4 py-2 text-center font-serif text-[11px] uppercase tracking-[0.3em] text-[var(--paper)]">
            Editor's note · special verdict — {critique.specialCase}
          </div>
        )}
        <header>
          <p className="font-serif text-[10px] uppercase tracking-[0.3em] text-black/60">
            By {persona.name}, Senior Critic
          </p>
          <h2 className="mt-1 font-serif text-3xl uppercase tracking-tight md:text-4xl">
            The Verdict
          </h2>
        </header>

        <p
          className="border-l-4 border-black pl-4 font-serif text-lg leading-relaxed first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-6xl first-letter:font-black first-letter:leading-[0.85]"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {critique.verdict}
        </p>

        <section>
          <h3 className="font-serif text-xl uppercase tracking-wider">
            Le Chef’s Redemption
          </h3>
          <p className="mt-2 font-serif italic leading-relaxed">
            {critique.redemption}
          </p>
        </section>

        {critique.recipes.length > 0 && (
          <section>
            <h3 className="font-serif text-xl uppercase tracking-wider">
              Three Paths Forward
            </h3>
            <div className="mt-3 grid gap-4 md:grid-cols-3">
              {critique.recipes.map((r, i) => (
                <div
                  key={i}
                  className="paper-card border-2 border-black p-4"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-serif text-[10px] uppercase tracking-widest text-black/60">
                      {r.tier}
                    </span>
                    <span className="font-serif text-[10px] tracking-widest text-black/60">
                      ~{r.timeMinutes}min · {r.estimatedCost}
                    </span>
                  </div>
                  <h4 className="mt-1 font-serif text-base font-black uppercase">
                    {r.title}
                  </h4>
                  <p className="mt-2 font-serif text-[11px] uppercase tracking-wider text-black/60">
                    Ingredients
                  </p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                    {r.ingredients.map((ing, k) => (
                      <li key={k}>{ing}</li>
                    ))}
                  </ul>
                  <p className="mt-2 font-serif text-[11px] uppercase tracking-wider text-black/60">
                    Steps
                  </p>
                  <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm">
                    {r.steps.map((s, k) => (
                      <li key={k}>{s}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>
        )}

        {critique.visionLabels.length > 0 && (
          <p className="font-serif text-[10px] uppercase tracking-widest text-black/40">
            Detected: {critique.visionLabels.slice(0, 6).join(" · ")}
          </p>
        )}
      </div>
    </motion.article>
  );
}
