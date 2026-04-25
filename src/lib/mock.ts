import type { Critique, PersonaId } from "@/types";

const MOCK_VERDICTS: Record<PersonaId, string> = {
  pathetique:
    "Mon Dieu. A bowl of beige resignation. The instant noodles weep into a broth that tastes of regret and the faint memory of a chicken bouillon cube purchased in 2019. The sad green flake — a hostage, dehydrated, screaming for context. Quelle tristesse. Two stars, and only because I am a generous man.",
  ragebot:
    "WHAT IS THIS?! IT'S RAW! Well — no — it's actually OVERCOOKED! YOU'VE MANAGED BOTH! The noodles are MUSH. The flavor packet — DUMPED IN WHOLE LIKE A LUNATIC! THIS IS NOT FOOD. THIS IS A HOSTAGE SITUATION. (...you can do better. I believe in you. Quietly.)",
  mom:
    "Oh. Is that... your dinner? No, it's fine. I'm not saying anything. Linda's son made coq au vin last Tuesday. From scratch. With the wine and everything. But this is fine too. I'm sure you're very busy. Did you call your grandmother? *sigh*",
  influencer:
    "Bestie. BESTIE. The way this is giving 'I gave up on Tuesday' vibes — no cap, this slops fr fr. The noodles? Limp. The flavor? Crying. The presentation? The presentation is literally on the floor right now. Ratio. Plus L. Plus you fell off. ✨ But like... I lowkey have a recipe that slaps so hard it'll restore your aura.",
  philosopher:
    "What IS this dish, truly? A boundary between hunger and meaning. We boil water. We pour. We eat. And in doing so we ask — for what? For whom? Camus would say this bowl is an act of rebellion against the absurd. I would say it's an act of giving up. Both can be true. Two stars. The void awards you nothing.",
  bear:
    "Bear see bowl. Bear confused. No berries. No salmon. Where fish? Soup small. Bear sad. *growl* Bear give two paw. Out of five paw. Bear teach human better food now. Bear recipe involve river. Are you ready for river?",
};

const MOCK_REDEMPTION: Record<PersonaId, string> = {
  pathetique:
    "If you MUST continue this trajectory, allow me. Drain half the broth. Whisk in one egg yolk while still warm — the noodles betray themselves into a carbonara of the damned. A scallion, sliced thin. A spoon of chili crisp if you have it. Suddenly: a meal. Almost.",
  ragebot:
    "FINE. CRACK ONE EGG. ONE! Mix in butter — REAL butter, not that yellow LIE. A handful of FROZEN PEAS. SALT. PEPPER. DONE. THAT'S DINNER. WAS IT HARD? NO. NOW DO IT.",
  mom:
    "I'll just... I'll just send you the recipe. The way I used to make it. Before you stopped calling. It's nothing fancy, sweetheart. Just love. Some chicken stock. A real egg. Not — not whatever this is.",
  influencer:
    "Bestie hear me out. Soft boiled egg. Sesame oil. Toasted sesame seeds. Scallion confetti. Chili oil drizzle for THE drama. Insta-story it. Watch the engagement absolutely SLAP. You're not depressed, you're eating noodle ASMR cuisine.",
  philosopher:
    "Perhaps... cooking is one of the few honest acts. We choose. We act. We season. Begin again: better broth. A vegetable cut with intention. An egg, soft. Eat slowly. Not as resignation. As small rebellion against the night.",
  bear:
    "Bear teach. Take fish — SALMON, fresh from river. Cook over fire stones. Add berries. Honey from log. Eat with paws. No spoon. No bowl. Bear way is best way.",
};

export function buildMockCritique(persona: PersonaId): Critique {
  return {
    id: "mock-" + Date.now().toString(36),
    createdAt: Date.now(),
    imageDataUrl:
      // tiny inline placeholder — 1x1 cream
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'><rect width='600' height='600' fill='%23f5efe1'/><text x='300' y='320' text-anchor='middle' font-family='serif' font-size='32' fill='%23222'>YOUR SAD LUNCH</text></svg>",
    visionLabels: ["noodle", "broth", "regret", "beige", "scallion"],
    detectedFood: "Instant noodles, with one (1) flake of green",
    persona,
    verdict: MOCK_VERDICTS[persona],
    rating: 2,
    redemption: MOCK_REDEMPTION[persona],
    recipes: [
      {
        title: "The Five-Minute Resurrection",
        tier: "broke",
        timeMinutes: 5,
        ingredients: [
          "What you already have",
          "1 egg",
          "1 scallion",
          "1 tsp soy sauce",
          "Optional: chili crisp",
        ],
        steps: [
          "Drain half the broth from the noodles you've ruined.",
          "Whisk one egg into the still-hot bowl. Stir aggressively.",
          "Slice the scallion. Throw it in.",
          "Soy sauce. Chili crisp if brave.",
          "Sit. Eat. Reconsider your life choices.",
        ],
        estimatedCost: "$2",
      },
      {
        title: "The Tuesday Upgrade",
        tier: "decent",
        timeMinutes: 15,
        ingredients: [
          "Fresh ramen noodles ($3)",
          "Real chicken stock",
          "1 soft-boiled egg",
          "1 handful spinach",
          "Sesame oil, soy, white pepper",
        ],
        steps: [
          "Boil stock with a smashed garlic clove and ginger coin.",
          "Soft-boil egg (6 min 30 sec, ice bath, peel).",
          "Cook noodles fresh. Drain.",
          "Plate: noodles, stock, spinach, egg halves.",
          "Drizzle sesame oil. Pretend you cared all along.",
        ],
        estimatedCost: "$6",
      },
      {
        title: "The Sunday Showpiece",
        tier: "fancy",
        timeMinutes: 90,
        ingredients: [
          "Chicken bones for tonkotsu-light stock",
          "Fresh ramen ($5)",
          "Pork belly chashu (slow-braised)",
          "Ajitsuke tamago",
          "Menma, scallion, nori, chili oil",
        ],
        steps: [
          "Simmer chicken bones with kombu 2 hours. Strain.",
          "Marinate halved soft eggs in soy/mirin/sake 4+ hours.",
          "Sear pork belly, braise in soy/sake/sugar 90 min.",
          "Cook fresh ramen. Compose like a still life.",
          "Photograph. Post. Receive the love you deserve.",
        ],
        estimatedCost: "$18",
      },
    ],
    specialCase: null,
  };
}

export function isMockMode(): boolean {
  // Server-only check; called from API routes.
  return (
    !process.env.GEMINI_API_KEY &&
    !process.env.GOOGLE_APPLICATION_CREDENTIALS &&
    !process.env.GOOGLE_API_KEY
  );
}
