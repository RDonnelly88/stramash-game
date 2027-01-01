import { fold, slips } from "./names";
import type { Square } from "./squares";

export const SECONDS = 120;
/** As many as anybody could be shown in the time. */
export const MOST = 60;

/** What was said to each clue, or null for a pass. A wrong answer isn't kept: they can have another go. */
export type VowelsRecord = { started?: number; said: (string | null)[]; stopped?: boolean };

export type VowelsView = {
  day: number;
  phase: "ready" | "play" | "end";
  clue?: { theme: string; text: string };
  done: { text: string; answer: string; note?: string; right: boolean }[];
  right: number;
  refused?: boolean;
  history?: Record<string, number | null>;
};

export function readVowels(value: unknown): VowelsRecord | null {
  if (!value || typeof value !== "object") return null;
  const { started, said, stopped } = value as Record<string, unknown>;
  if (
    !Array.isArray(said) ||
    said.length > MOST ||
    !said.every((s) => s === null || (typeof s === "string" && s.length <= 80))
  ) {
    return null;
  }
  return {
    said,
    ...(typeof started === "number" && { started }),
    ...(stopped === true && { stopped }),
  };
}

/** The letters of an answer, run together. "And" goes, so "Ibrox and Rangers" and "Ibrox Rangers" are one answer. */
const letters = (text: string) =>
  fold(text)
    .replaceAll(/\band\b/g, " ")
    .replaceAll(" ", "");

export const consonants = (text: string) =>
  letters(text)
    .replaceAll(/[aeiou]/g, "")
    .toUpperCase();

/** Who or what a clue is about, so a ground is the same ground with its club beside it or without. */
export const subject = (theme: string, answer: string) =>
  /^(Ground|Player) and club/.test(theme) ? answer.slice(0, answer.lastIndexOf(" and ")) : answer;

/** Right if it's what was meant: a long name is allowed a slip or two of the thumb. */
export function says(typed: string, answer: string) {
  const a = letters(answer);
  const t = letters(typed);
  const limit = a.length > 10 ? 2 : a.length > 5 ? 1 : 0;
  return t.length > 0 && slips(t, a, limit) <= limit;
}

/** Everything they were shown, eight to a row. */
export function vowelsSquares(view: VowelsView): Square[][] {
  const marks = view.done.map((d): Square => (d.right ? "right" : "wrong"));
  return Array.from({ length: Math.ceil(marks.length / 8) }, (_, r) =>
    marks.slice(r * 8, r * 8 + 8),
  );
}
