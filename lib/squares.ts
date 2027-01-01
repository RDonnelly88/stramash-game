/**
 * How a finished game looks without giving anything away: rows of coloured
 * squares. The message, the picture and the page all draw from these.
 */
export type Square = "right" | "near" | "wrong" | "one" | "two" | "three" | "four";

const EMOJI: Record<Square, string> = {
  right: "🟩",
  near: "🟨",
  wrong: "⬜",
  one: "🟩",
  two: "🟨",
  three: "🟪",
  four: "🟦",
};

export const emoji = (rows: Square[][]) =>
  rows.map((r) => r.map((s) => EMOJI[s]).join("")).join("\n");
