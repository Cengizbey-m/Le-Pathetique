import "server-only";

import { GoogleGenerativeAI } from "@google/generative-ai";
import { PERSONAS } from "@/lib/personas";
import type { PersonaId, Recipe, SpecialCase } from "@/types";

let cached: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (cached) return cached;
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  cached = new GoogleGenerativeAI(key);
  return cached;
}

export type GeneratedCritique = {
  verdict: string;
  rating: number;
  redemption: string;
  recipes: Recipe[];
  specialCase: SpecialCase;
};

const RESPONSE_SCHEMA = `
Return ONLY valid JSON, no markdown fences, no commentary, no prose outside the JSON. Schema:
{
  "specialCase": "banana" | "pizza" | "michelin" | "money" | "person" | "wall" | null,
  "verdict": string,           // The roast itself, IN CHARACTER. ~80-150 words.
  "rating": number,            // 0-5, can be 0.5 increments. Most sad food rates 1-3.
  "redemption": string,        // 1-3 sentences. Begrudging useful advice IN CHARACTER.
  "recipes": [
    {
      "title": string,
      "tier": "broke" | "decent" | "fancy",
      "timeMinutes": number,
      "ingredients": string[],
      "steps": string[],
      "estimatedCost": string
    }
  ]
}

specialCase rules — set this BEFORE writing the verdict by looking at the image:
- "michelin" if the photo clearly shows a fine-dining / Michelin-style plate: tasting-menu portion, intentional plating, edible flowers, smears, foams, tweezered garnishes, micro-greens, white tablecloth, expensive ingredients (truffle, caviar, wagyu, uni). This app is for SAD food, so a competent dish should be REJECTED.
- "banana" if the dominant subject is a banana (whole, peeled, on a plate).
- "pizza" if the dominant subject is pizza (any kind).
- "money" if the photo shows currency, cash, banknotes, coins, or a bribe.
- "person" if the dominant subject is a human being (face, selfie, portrait).
- "wall" if the photo shows essentially nothing edible — a blank wall, ceiling, empty plate, empty room, blurry void.
- null otherwise. Most submissions will be null.

If specialCase is non-null, "recipes" must be an empty array [] and the verdict/rating/redemption can be short — they will be overridden anyway.

If specialCase is null, you MUST return exactly 3 recipes — one per tier (broke, decent, fancy) — that progressively upgrade the dish that was photographed. Recipes must be REAL and actually cookable. The persona's voice should colour the recipe titles and step language without breaking the cookability.
`.trim();

function dataUrlToInline(dataUrl: string): { mimeType: string; data: string } | null {
  const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!m) return null;
  return { mimeType: m[1], data: m[2] };
}

export async function generateCritique(args: {
  imageDataUrl: string;
  detectedFood: string;
  labels: string[];
  persona: PersonaId;
}): Promise<GeneratedCritique> {
  const persona = PERSONAS[args.persona];
  const model = getClient().getGenerativeModel({
    model: "gemini-flash-latest",
    systemInstruction: persona.systemPrompt,
    generationConfig: {
      temperature: 0.95,
      responseMimeType: "application/json",
    },
  });

  const userText = `
A reader has submitted a photograph for review.

Vision API detected: ${args.detectedFood}
All labels: ${args.labels.join(", ") || "(none)"}

First, examine the photograph yourself and decide if it falls into one of the special cases described in the schema. Then, write the critique IN YOUR PERSONA'S VOICE.

${RESPONSE_SCHEMA}
`.trim();

  const inline = dataUrlToInline(args.imageDataUrl);
  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [{ text: userText }];
  if (inline) parts.push({ inlineData: inline });

  const res = await model.generateContent(parts);
  const text = res.response.text().trim();

  const cleaned = text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsed: Partial<GeneratedCritique> = {};
  try {
    parsed = JSON.parse(cleaned) as Partial<GeneratedCritique>;
  } catch {
    parsed = {};
  }

  const validSpecial: SpecialCase[] = [
    "banana",
    "pizza",
    "michelin",
    "money",
    "person",
    "wall",
    null,
  ];
  const sc = parsed.specialCase ?? null;
  const specialCase: SpecialCase = (validSpecial as unknown[]).includes(sc)
    ? (sc as SpecialCase)
    : null;

  return {
    specialCase,
    verdict: String(parsed.verdict ?? ""),
    rating: Math.max(0, Math.min(5, Number(parsed.rating ?? 2))),
    redemption: String(parsed.redemption ?? ""),
    recipes: Array.isArray(parsed.recipes) ? parsed.recipes.slice(0, 3) : [],
  };
}
