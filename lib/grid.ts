import type { Square } from "./squares";

export const SIZE = 3;
export const SQUARES = SIZE * SIZE;
export const SHOTS = 9;

/** The first day a player's whole career counts. Before it, only clubs since the 2013–14 season did, and those days are marked as they were played. */
const WHOLE = 3;
export const wholeCareers = (day: number) => day >= WHOLE;

export type GridRecord = { shots: { square: number; player: string }[]; ended?: boolean };

export type GridView = {
  day: number;
  rows: string[];
  cols: string[];
  /** Who's in each square, how many would fit it, and once it's over, who they are */
  squares: { player: string | null; name: string | null; fit: number; who?: string[] }[];
  left: number;
  score: number;
  over: boolean;
  /** How the shot just taken went. A doubtful one is refused: it isn't kept, and costs nothing. */
  last?: { name: string; verdict: "in" | "out" | "unsure"; clubs: string[] };
  refused?: boolean;
  history?: Record<string, number | null>;
};

export function readGrid(value: unknown): GridRecord | null {
  if (!value || typeof value !== "object") return null;
  const { shots, ended } = value as Record<string, unknown>;
  if (!Array.isArray(shots) || shots.length > SHOTS) return null;
  const ok = shots.every(
    (s) =>
      s &&
      typeof s === "object" &&
      Number.isInteger(s.square) &&
      s.square >= 0 &&
      s.square < SQUARES &&
      typeof s.player === "string" &&
      s.player.length <= 80,
  );
  return ok
    ? {
        shots: shots.map((s) => ({ square: s.square, player: s.player })),
        ...(ended === true && { ended }),
      }
    : null;
}

export const gridSquares = (view: GridView): Square[][] =>
  view.rows.map((_, r) =>
    view.squares.slice(r * SIZE, r * SIZE + SIZE).map((s) => (s.player ? "right" : "wrong")),
  );
