import "server-only";

import { analyzeImage } from "@/lib/vision";
import { generateCritique } from "@/lib/gemini";
import { detectSpecialCase, specialCaseCritique } from "@/lib/special-cases";
import { buildMockCritique, isMockMode } from "@/lib/mock";
import type { Critique, PersonaId } from "@/types";

function newId(): string {
  return (
    Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8)
  );
}

export async function runCritiquePipeline(args: {
  imageDataUrl: string;
  persona: PersonaId;
}): Promise<Critique> {
  if (isMockMode()) {
    const mock = buildMockCritique(args.persona);
    return { ...mock, imageDataUrl: args.imageDataUrl, id: newId() };
  }

  // 1. Vision API — what's in the photo? (Used for the prize track + as a
  //    fallback signal for special-case detection.)
  const { labels, detectedFood } = await analyzeImage(args.imageDataUrl);

  // 2. Gemini — multimodal pass: it sees the image directly AND the labels,
  //    classifies the special case, and writes the critique in one round-trip.
  const generated = await generateCritique({
    imageDataUrl: args.imageDataUrl,
    detectedFood,
    labels,
    persona: args.persona,
  });

  // 3. If Gemini classified a special case, override with our hand-tuned copy
  //    so the easter egg copy is consistent. If Gemini missed it, fall back to
  //    the keyword heuristic against Vision labels.
  const specialCase = generated.specialCase ?? detectSpecialCase(labels);
  if (specialCase) {
    const overrides = specialCaseCritique(specialCase, args.persona);
    if (overrides) {
      return {
        id: newId(),
        createdAt: Date.now(),
        imageDataUrl: args.imageDataUrl,
        visionLabels: labels,
        detectedFood,
        persona: args.persona,
        verdict: overrides.verdict,
        rating: overrides.rating,
        redemption: overrides.redemption,
        recipes: [],
        specialCase,
      };
    }
  }

  return {
    id: newId(),
    createdAt: Date.now(),
    imageDataUrl: args.imageDataUrl,
    visionLabels: labels,
    detectedFood,
    persona: args.persona,
    verdict: generated.verdict,
    rating: generated.rating,
    redemption: generated.redemption,
    recipes: generated.recipes,
    specialCase: null,
  };
}
