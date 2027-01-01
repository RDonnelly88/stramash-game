import type { Square } from "./squares";

export const QUESTIONS = 3;
/** What naming the fourth club is worth: after one club, two, three, and once the player's named. */
export const POINTS = [5, 3, 2, 1];
export const MAX = QUESTIONS * POINTS[0];

/** Every go in order, across all the day's questions: a club, or null for asking to see more. */
export type SequencesRecord = { goes: (string | null)[] };

/** A club in a career. One still to be shown has no name. */
type Spell = { name?: string; years?: string };

export type Question = {
  clubs: Spell[];
  /** Goes taken at it */
  goes: number;
  state: "open" | "right" | "missed";
  /** What it's worth now, or what it earned */
  points: number;
  /** Whose career it is, once that's been given or it's over */
  player?: string;
};

export type SequencesView = {
  day: number;
  /** Those that have been, and the one being played */
  questions: Question[];
  score: number;
  over: boolean;
  history?: Record<string, number | null>;
};

export function readSequences(value: unknown): SequencesRecord | null {
  if (!value || typeof value !== "object") return null;
  const { goes } = value as Record<string, unknown>;
  if (
    !Array.isArray(goes) ||
    goes.length > QUESTIONS * POINTS.length ||
    !goes.every((g) => g === null || (typeof g === "string" && g.length <= 40))
  ) {
    return null;
  }
  return { goes };
}

/** A row for each question: a blank for every go that didn't do it, then the one that did. */
export const sequencesSquares = (view: SequencesView): Square[][] =>
  view.questions.map((q) =>
    Array.from({ length: q.goes }, (_, i): Square =>
      q.state === "right" && i === q.goes - 1 ? "right" : "wrong",
    ),
  );
