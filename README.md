# LE PATHÉTIQUE

> *Michelin-star reviews for your sad, sad food.*

A pretentious AI food critic that judges whatever miserable meal you point your camera at — out loud, in a French accent — then teaches you how to fix it with three real recipes.

Built for **BearHacks 2026** — theme: *"Break the Norm"*.

## Stack

- **Next.js 16** (App Router, Turbopack) + **React 19** + **TypeScript**
- **Tailwind CSS 4** — brutalist newspaper styling
- **Framer Motion** — page tilts, polaroid drops
- **Google Cloud Vision** — what's in the photo (label + object detection)
- **Google Gemini Flash (multimodal)** — sees the image directly, classifies special cases (Michelin / banana / pizza / money / person / wall), and writes the in-character critique + 3 recipes
- **ElevenLabs** — speaks the verdict aloud
- **Web Audio API + SpeechSynthesis** — programmatic SFX for easter eggs (no shipped audio assets)

## Local setup

```bash
npm install
cp .env.example .env.local   # then fill in keys
npm run dev
# → open http://localhost:3000
```

## Easter Egg Catalog (13 total)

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
| 9 | Long-press the title (700ms) | Off-Menu Critiques panel — past verdicts + easter-egg progress |
| 10 | Photo of a blank wall / nothing | "Negative space as protest. 4.5 stars." |
| 11 | Photo of a person | "I am a food critic. NOT a people critic." |
| 12 | 30s idle | Tab title silently becomes "I'm watching you eat" |
| 13 | Subscribe button | Ka-ching + "You are subscriber #1. (You are also the only one.)" — every time |

Found-counter is shown next to the subscribe button (`Eggs · N/13`).

## How the pipeline works

```
photo → Vision API (labels) → Gemini Flash (image + labels) → critique + specialCase
                                                                      ↓
                                       hand-tuned override copy ←  if specialCase
```

`specialCase` is decided by Gemini looking at the image directly — Vision API's text labels alone aren't reliable enough to detect a Michelin plate. The Vision API call is still part of the pipeline (used for "Best Use of Google Cloud Vision API") and as a safety-net keyword classifier in `src/lib/special-cases.ts`.

## Without API keys

The app falls back to mock mode and is fully demoable from canned data — useful if WiFi dies during the demo.

## Submission checklist

- [ ] Public GitHub repo
- [ ] 3-minute demo video
- [ ] Devpost entry at bearhacks2026.devpost.com
- [ ] Theme: Break the Norm

Due Sunday Apr 26 by 10 AM.

## Prize tracks targeted

- **Best Use of Google Cloud Vision API**
- **Best Use of ElevenLabs**
- **Best UI/UX Design**
- **Most Fun Project**
- Top 3 overall
