import type { Square } from "./squares";

export const SECONDS = 150;
export const LIVES = 3;
export const TILES = 16;
export const MAX = 10;
/** Goes are free until two groups are in, so a record can be long, but not endless. */
const MOST = 250;

/** The first four colours a group can have, in the order the groups go in. */
export const GROUPS = ["one", "two", "three", "four"] as const;

export type WallRecord = {
  /** When the clock was started, by the player's own clock */
  started?: number;
  fours: number[][];
  /** Time ran out, or they gave up */
  stopped?: boolean;
  /** Seconds on the clock when the last four went in */
  took?: number;
  /** Whether the link being asked about has been turned over */
  shown?: boolean;
  /** Whether they had each link, in the order the groups are shown */
  links: boolean[];
};

export type WallGroup = {
  tiles: number[];
  found: boolean;
  link?: string;
  had?: boolean;
  hidden?: string[];
};

export type WallView = {
  day: number;
  phase: "ready" | "play" | "link" | "end";
  tiles: string[];
  /** Whether the tiles are clubs, whose names aren't a first name and a surname */
  clubs: boolean;
  groups: WallGroup[];
  found: number;
  lives: number;
  /** How the four just picked went: how many of them belong together */
  last?: number;
  score: number;
  took?: number;
  history?: Record<string, number | null>;
};

export function readWall(value: unknown): WallRecord | null {
  if (!value || typeof value !== "object") return null;
  const { started, fours, stopped, took, shown, links } = value as Record<string, unknown>;
  if (
    !Array.isArray(fours) ||
    fours.length > MOST ||
    !Array.isArray(links) ||
    links.length > 4 ||
    !links.every((l) => typeof l === "boolean")
  ) {
    return null;
  }
  const four = (f: unknown) =>
    Array.isArray(f) &&
    f.length === 4 &&
    new Set(f).size === 4 &&
    f.every((t) => Number.isInteger(t) && t >= 0 && t < TILES);
  if (!fours.every(four)) return null;
  return {
    fours,
    links,
    ...(typeof started === "number" && { started }),
    ...(typeof took === "number" && took >= 0 && took <= SECONDS && { took }),
    ...(stopped === true && { stopped }),
    ...(shown === true && { shown }),
  };
}

/** The groups found, in their colours, over the links they had. */
export const wallSquares = (view: WallView): Square[][] => [
  view.groups.map((g, i) => (g.found ? GROUPS[i] : "wrong")),
  view.groups.map((g, i) => (g.had ? GROUPS[i] : "wrong")),
];
