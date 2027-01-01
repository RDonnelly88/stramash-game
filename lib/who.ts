import type { Square } from "./squares";

export const GUESSES = 8;

/** A day's guesses, by player. */
export type WhoRecord = { guesses: string[]; ended?: boolean };

export type Clue = {
  label: "club" | "role" | "nation" | "age" | "no.";
  value: string;
  state: "right" | "near" | "wrong";
  /** Which way the answer lies, for a number */
  arrow?: "up" | "down";
};

export type WhoView = {
  day: number;
  /** Newest last */
  lines: { id: string; clues: Clue[] }[];
  left: number;
  over: boolean;
  found: boolean;
  answer?: { name: string; club: string };
  history?: Record<string, number | null>;
};

export function readWho(value: unknown): WhoRecord | null {
  if (!value || typeof value !== "object") return null;
  const { guesses, ended } = value as Record<string, unknown>;
  if (
    !Array.isArray(guesses) ||
    guesses.length > GUESSES ||
    !guesses.every((g) => typeof g === "string" && g.length <= 80)
  ) {
    return null;
  }
  return { guesses, ...(ended === true && { ended }) };
}

export const whoSquares = (view: WhoView): Square[][] =>
  view.lines.map((l) => l.clues.map((c) => c.state));
