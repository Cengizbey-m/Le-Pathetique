"use client";

import type { Critique } from "@/types";

const KEY = "le-pathetique:history";
const BEAR_KEY = "le-pathetique:bear-mode";
const RAGEBOT_KEY = "le-pathetique:ragebot-unlocked";
const EGGS_KEY = "le-pathetique:eggs-found";

export const ALL_EGGS = [
  "konami",
  "michelin",
  "money",
  "love-my-food",
  "logo-7",
  "three-sad",
  "banana",
  "pizza",
  "long-press",
  "wall",
  "person",
  "idle-30s",
  "subscribe",
] as const;

export type EggId = (typeof ALL_EGGS)[number];

export function loadHistory(): Critique[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Critique[];
  } catch {
    return [];
  }
}

export function saveCritique(c: Critique): void {
  if (typeof window === "undefined") return;
  // Strip the base64 image — too heavy for localStorage. Keep only metadata.
  const slim: Critique = { ...c, imageDataUrl: "" };
  const all = [slim, ...loadHistory()].slice(0, 20);
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    try {
      localStorage.removeItem(KEY);
      localStorage.setItem(KEY, JSON.stringify([slim]));
    } catch {
      /* history is non-critical */
    }
  }
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}

export function isBearUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(BEAR_KEY) === "1";
}
export function unlockBear(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(BEAR_KEY, "1");
}

export function isRagebotUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(RAGEBOT_KEY) === "1";
}
export function unlockRagebot(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(RAGEBOT_KEY, "1");
}

function readEggs(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(EGGS_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? (arr as string[]) : []);
  } catch {
    return new Set();
  }
}

function writeEggs(set: Set<string>) {
  try {
    localStorage.setItem(EGGS_KEY, JSON.stringify([...set]));
  } catch {
    /* non-critical */
  }
}

/**
 * Mark an easter egg as found. Returns true if this is the FIRST time we've
 * seen this egg in the current session (so the caller can fire one-shot SFX
 * without spamming).
 */
export function markEggFound(id: EggId): boolean {
  if (typeof window === "undefined") return false;
  const set = readEggs();
  if (set.has(id)) return false;
  set.add(id);
  writeEggs(set);
  return true;
}

export function getEggsFound(): EggId[] {
  const set = readEggs();
  return ALL_EGGS.filter((e) => set.has(e));
}
