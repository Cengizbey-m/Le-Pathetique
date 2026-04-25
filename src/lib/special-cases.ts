import type { Critique, PersonaId, SpecialCase } from "@/types";

export function detectSpecialCase(labels: string[]): SpecialCase {
  const lower = labels.map((l) => l.toLowerCase());
  const has = (...needles: string[]) =>
    needles.some((n) => lower.some((l) => l.includes(n)));

  if (has("banana")) return "banana";
  if (has("pizza")) return "pizza";
  if (has("currency", "money", "banknote", "dollar", "cash", "coin"))
    return "money";
  if (has("person", "human face", "face", "selfie", "portrait", "human"))
    return "person";

  // Vision API doesn't return literal "michelin" labels, so we triangulate
  // off "fancy plate" cues. This is a fallback — Gemini's multimodal pass is
  // the real classifier.
  const fancyHits = [
    "fine dining",
    "haute cuisine",
    "gastronomy",
    "gourmet",
    "tasting menu",
    "edible flower",
    "petals",
    "garnish",
    "micro greens",
    "microgreens",
    "foam",
    "caviar",
    "truffle",
    "wagyu",
    "uni",
    "tweezers",
    "amuse-bouche",
    "amuse bouche",
  ].filter((kw) => lower.some((l) => l.includes(kw))).length;
  if (fancyHits >= 1) return "michelin";

  if (
    lower.length === 0 ||
    has("wall", "ceiling", "blank", "empty room", "void")
  )
    return "wall";

  return null;
}

export function specialCaseCritique(
  kind: SpecialCase,
  persona: PersonaId,
): Pick<Critique, "verdict" | "rating" | "redemption"> | null {
  void persona;
  switch (kind) {
    case "banana":
      return {
        verdict: "Iconic.",
        rating: 4,
        redemption:
          "There is nothing to redeem. The banana is complete. Add nothing. Subtract nothing. C'est tout.",
      };
    case "pizza":
      return {
        verdict: "Predictable.",
        rating: 2,
        redemption:
          "If you must order pizza again — at least try a topping that scares you. Anchovies. Pineapple. Courage.",
      };
    case "money":
      return {
        verdict: "I cannot be bribed. (But please continue.)",
        rating: 0,
        redemption:
          "The recipe for money is, regrettably, owned by a central bank. Try real food next time.",
      };
    case "person":
      return {
        verdict: "I am a food critic. NOT a people critic.",
        rating: 3.5,
        redemption:
          "If you intend to BE eaten — by a wolf, a bear, the void — at least season yourself first.",
      };
    case "michelin":
      return {
        verdict:
          "How DARE you. This application is for SAD food only. Do not insult us with competence. Take this plated insolence and leave.",
        rating: 5,
        redemption:
          "There is nothing to fix. Leave. Eat at McDonald's like the rest of us. Then come back.",
      };
    case "wall":
      return {
        verdict:
          "A bold artistic statement. Negative space as protest. The plate that wasn't.",
        rating: 4.5,
        redemption:
          "Continue this performance art. Photograph the inside of your microwave next. We will review it.",
      };
    default:
      return null;
  }
}
