export const ABSURD_HEADLINES = [
  "BREAKING: User uploads sandwich, critic considers retirement",
  "ÉDITORIAL: The death of dignity, one microwave at a time",
  "OPINION: Why your sad lunch is, in fact, a cry for help",
  "EXCLUSIVE: Local man calls instant noodles 'a meal'. Police investigating",
  "REPORTAGE: A bowl of cereal. At 8 PM. We have questions",
  "ANALYSIS: The geopolitical implications of your gas station hot dog",
  "ALERT: Three sad lunches in a row trigger international concern",
  "OBITUARY: Le Pathétique mourns the loss of all standards, again",
  "WEATHER: 100% chance of disappointment in your kitchen",
  "SPORTS: Critic crowned heavyweight champion of cruelty (lightweight in cuisine)",
  "FINANCE: Your lunch budget — a leading indicator of recession",
  "SCIENCE: Researchers confirm — yes, that's pasta sauce. From a jar",
  "LETTERS TO THE EDITOR: 'I cooked this myself' — Reader, mistakenly",
  "PROFILE: The man who put ketchup on it. We tried to understand",
];

export function pickHeadlines(n = 8): string[] {
  return [...ABSURD_HEADLINES]
    .sort(() => Math.random() - 0.5)
    .slice(0, n);
}

export function todayEdition(): string {
  const now = new Date();
  const months = [
    "JANVIER",
    "FÉVRIER",
    "MARS",
    "AVRIL",
    "MAI",
    "JUIN",
    "JUILLET",
    "AOÛT",
    "SEPTEMBRE",
    "OCTOBRE",
    "NOVEMBRE",
    "DÉCEMBRE",
  ];
  return `ÉDITION DU ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}
