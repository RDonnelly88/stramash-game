import type { Route } from "next";

/**
 * Each game's record as numbers: what's under a finished day, and what My
 * stats shows for all of them. A record is the server's marking of the days a
 * player finished, keyed by day. Nothing is kept as a running tally.
 */
import { SQUARES } from "./grid";
import { MAX as SEQUENCES_MAX } from "./sequences";
import { MOST as VOWELS_MAX } from "./vowels";
import { MAX as WALL_MAX } from "./wall";
import { GUESSES } from "./who";

export type GameKey = "who" | "grid" | "sequences" | "wall" | "vowels";

/** What a finished day scored, or null for a player never found. */
export type History = Map<number, number | null>;
type Stat = { label: string; value: string | number };
type Tone = "top" | "done" | "miss";

type Game = {
  title: string;
  /** What it's called where there's little room */
  short: string;
  href: Route;
  /** What a day can score, and whether fewer is better, as it is for guesses */
  scores: { least: number; most: number; fewer?: true };
  /** The two numbers of its own that a game shows, beside days played and the streak */
  own: (scores: number[]) => [Stat, Stat];
  mark: (score: number | null) => { text: string; tone: Tone };
  /** How a day reads in a message */
  result: (score: number | null) => string;
};

const mean = (scores: number[]) =>
  scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : "–";
const best = (scores: number[]) => (scores.length ? Math.max(...scores) : "–");

/** Two of the three from a couple of clubs. */
const SEQUENCES_TOP = 9;
/** Right in two minutes. Few get here. */
const VOWELS_TOP = 15;

export const GAMES: Record<GameKey, Game> = {
  who: {
    title: "Who is it?",
    short: "Who?",
    href: "/",
    scores: { least: 1, most: GUESSES, fewer: true },
    own: (scores) => [
      { label: "Found", value: scores.length },
      { label: "Average", value: mean(scores) },
    ],
    mark: (s) =>
      s === null ? { text: "✗", tone: "miss" } : { text: `#${s}`, tone: s <= 3 ? "top" : "done" },
    result: (s) => `${s ?? "X"}/${GUESSES}`,
  },
  grid: {
    title: "The grid",
    short: "Grid",
    href: "/grid",
    scores: { least: 0, most: SQUARES },
    own: (scores) => [
      { label: "Perfect", value: scores.filter((s) => s === SQUARES).length },
      { label: "Average", value: mean(scores) },
    ],
    mark: (s) => ({ text: String(s), tone: s === SQUARES ? "top" : "done" }),
    result: (s) => `${s}/${SQUARES}`,
  },
  sequences: {
    title: "Sequences",
    short: "Sequences",
    href: "/sequences",
    scores: { least: 0, most: SEQUENCES_MAX },
    own: (scores) => [
      { label: "Best", value: best(scores) },
      { label: "Average", value: mean(scores) },
    ],
    mark: (s) => ({ text: String(s), tone: s! >= SEQUENCES_TOP ? "top" : "done" }),
    result: (s) => `${s}/${SEQUENCES_MAX}`,
  },
  wall: {
    title: "The wall",
    short: "Wall",
    href: "/wall",
    scores: { least: 0, most: WALL_MAX },
    own: (scores) => [
      { label: "Best", value: best(scores) },
      { label: "Average", value: mean(scores) },
    ],
    mark: (s) => ({ text: String(s), tone: s === WALL_MAX ? "top" : "done" }),
    result: (s) => `${s}/${WALL_MAX}`,
  },
  vowels: {
    title: "Missing vowels",
    short: "Vowels",
    href: "/vowels",
    scores: { least: 0, most: VOWELS_MAX },
    own: (scores) => [
      { label: "Best", value: best(scores) },
      { label: "Average", value: mean(scores) },
    ],
    mark: (s) => ({ text: String(s), tone: s! >= VOWELS_TOP ? "top" : "done" }),
    result: (s) => `${s} right`,
  },
};

export const GAME_KEYS = Object.keys(GAMES) as GameKey[];

export const byDay = (history: Record<string, number | null> = {}): History =>
  new Map(Object.entries(history).map(([day, score]) => [Number(day), score]));

/** Days finished in a row, back from today, or from yesterday if today's still to play. Days caught up on later don't count. */
export function streak(history: History, today: number, late: ReadonlySet<number> = new Set()) {
  const onTime = (day: number) => history.has(day) && !late.has(day);
  let run = 0;
  for (let day = onTime(today) ? today : today - 1; onTime(day); day--) run++;
  return run;
}

export function stats(
  game: GameKey,
  history: History,
  today: number,
  late?: ReadonlySet<number>,
): Stat[] {
  const scores = [...history.values()].filter((s) => s !== null);
  return [
    { label: "Played", value: history.size },
    { label: "Streak", value: streak(history, today, late) },
    ...GAMES[game].own(scores),
  ];
}

/** Where a shared result points. The day is there because chat apps keep the preview of an address they've seen: it plays today's game whenever it's opened. */
export const shareLink = (origin: string, href: Route, day: number) => `${origin}${href}?s=${day}`;

/** One game's day as a message: what it was, how it went, and where to play it. */
export const shareGame = (
  game: GameKey,
  day: number,
  score: number | null,
  squares: string,
  url: string,
) =>
  [`Stramash #${day} · ${GAMES[game].title} ${GAMES[game].result(score)}`, squares, url].join("\n");

/** Every game finished on a day, in one message. */
export const shareDay = (
  day: number,
  finished: Partial<Record<GameKey, number | null>>,
  url: string,
) =>
  [
    `Stramash #${day}`,
    ...GAME_KEYS.filter((k) => k in finished).map(
      (k) => `${GAMES[k].title} ${GAMES[k].result(finished[k] ?? null)}`,
    ),
    url,
  ].join("\n");
