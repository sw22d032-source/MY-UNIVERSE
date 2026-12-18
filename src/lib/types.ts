export type Step =
  | "welcome"
  | "name"
  | "photo"
  | "twoStars"
  | "stars"
  | "reasons"
  | "moon"
  | "jar"
  | "puzzle"
  | "letter"
  | "mood"
  | "finale";

/** Хуудаснуудын дараалал */
export const ORDER: Step[] = [
  "welcome",
  "name",
  "photo",
  "twoStars",
  "stars",
  "reasons",
  "moon",
  "jar",
  "puzzle",
  "letter",
  "mood",
  "finale",
];

export const nextOf = (s: Step): Step => ORDER[Math.min(ORDER.indexOf(s) + 1, ORDER.length - 1)];
