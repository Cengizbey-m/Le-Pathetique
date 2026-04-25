export type PersonaId =
  | "pathetique"
  | "ragebot"
  | "mom"
  | "influencer"
  | "philosopher"
  | "bear";

export type SpecialCase =
  | "banana"
  | "pizza"
  | "michelin"
  | "money"
  | "person"
  | "wall"
  | null;

export type Recipe = {
  title: string;
  tier: "broke" | "decent" | "fancy";
  timeMinutes: number;
  ingredients: string[];
  steps: string[];
  estimatedCost: string;
};

export type Critique = {
  id: string;
  createdAt: number;
  imageDataUrl: string;
  visionLabels: string[];
  detectedFood: string;
  persona: PersonaId;
  verdict: string;
  rating: number;
  redemption: string;
  recipes: Recipe[];
  audioUrl?: string;
  specialCase: SpecialCase;
};

export type Persona = {
  id: PersonaId;
  name: string;
  tagline: string;
  voiceId: string;
  unlocked: boolean;
  systemPrompt: string;
};

export type AnalyzeRequest = {
  imageDataUrl: string;
  persona: PersonaId;
};

export type AnalyzeResponse =
  | { ok: true; critique: Critique }
  | { ok: false; error: string };

export type SpeakRequest = {
  text: string;
  voiceId: string;
};
