# LE PATHÉTIQUE

> *Michelin-star reviews for your sad, sad food.*

Point your camera at whatever miserable meal you made tonight. A pretentious French food critic judges it out loud, accent and all, and then teaches you how to fix it with three real recipes.

I built it solo in one weekend for **BearHacks 2026** (theme: *"Break the Norm"*). It lives on [Devpost](https://devpost.com/software/le-pathetique).

## Stack

- **Next.js 16** (App Router, Turbopack), **React 19** and **TypeScript**
- **Tailwind CSS 4** for the brutalist newspaper look
- **Framer Motion** for the page tilts and polaroid drops
- **Google Cloud Vision** to see what's in the photo (labels and objects)
- **Google Gemini Flash** (multimodal) to look at the image itself, spot the special cases (Michelin plate, banana, pizza, money, a person, a blank wall) and write the critique plus three recipes in character
- **ElevenLabs** to read the verdict out loud
- **Web Audio API and SpeechSynthesis** for the easter egg sound effects, all made in code (no audio files shipped)

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in your keys
npm run dev
# open http://localhost:3000
```

No keys? It starts in mock mode with canned critiques, so you can still click around and collect eggs.

## Easter eggs (13 of them)

| # | Trigger | Effect |
|---|---|---|
| 1 | Konami code (↑↑↓↓←→←→ba) | Klaxon + voice "GORDON RAGEBOT MODE ENGAGED", page shakes, Ragebot persona unlocked |
| 2 | Photo of a real Michelin-style plate | "How DARE you. This application is for SAD food only." (detected by Gemini multimodal) |
| 3 | Photo of money | "I cannot be bribed. (But please continue.)" |
| 4 | Type "I love my food" anywhere | Subtle modal: "...Are you sure?" |
| 5 | Click the masthead 7 times | Bear cursor across the page + bear growl + Bear persona unlocked |
| 6 | 3 critiques in a row | Concerned-friend modal: "Are you alright?" |
| 7 | Photo of a banana | "Iconic." |
| 8 | Photo of a pizza | "Predictable." |
| 9 | Long-press the title (700ms) | Off-Menu Critiques panel: past verdicts + easter-egg progress |
| 10 | Photo of a blank wall / nothing | "Negative space as protest. 4.5 stars." |
| 11 | Photo of a person | "I am a food critic. NOT a people critic." |
| 12 | 30s idle | Tab title silently becomes "I'm watching you eat" |
| 13 | Subscribe button | Ka-ching + "You are subscriber #1. (You are also the only one.)", every time |

The found counter sits next to the subscribe button (`Eggs · N/13`).

## How the pipeline works

```
photo → Vision API (labels) → Gemini Flash (image + labels) → critique + specialCase
                                                                      ↓
                                       hand-tuned override copy ←  if specialCase
```

`specialCase` is decided by Gemini looking at the image directly, because Vision's text labels alone can't tell a Michelin plate from a sad one. The Vision call stays in the pipeline: it was my ticket for the "Best Use of Google Cloud Vision API" track, and it works as a keyword safety net in `src/lib/special-cases.ts`.

## Status

The hackathon is over and the live deployment is offline for now (a critic who talks this much gets expensive). Run it locally, mock mode works without any keys.
