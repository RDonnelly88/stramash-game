/**
 * Which days were played after their own day, from Past days. A streak is
 * days played as they came round, so a day caught up on later counts towards
 * everything else but not that. Only the days are kept, under one key: each
 * game's record of a day stays where it is.
 */
import type { GameKey } from "./records";

const KEY = "stramash.late";

type Late = Partial<Record<GameKey, number[]>>;

/** What's in storage, as days by game; anything that isn't a list of day numbers is dropped. */
export function readLate(raw: string | null): Late {
  try {
    const value: unknown = raw ? JSON.parse(raw) : {};
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const late: Late = {};
    for (const [game, days] of Object.entries(value)) {
      if (Array.isArray(days)) {
        late[game as GameKey] = days.filter((d): d is number => Number.isInteger(d) && d >= 1);
      }
    }
    return late;
  } catch {
    return {};
  }
}

const load = () => {
  try {
    return readLate(window.localStorage.getItem(KEY));
  } catch {
    return {};
  }
};

/** The days of a game that were caught up on. */
export function lateDays(game: GameKey) {
  return new Set(load()[game] ?? []);
}

/** Notes that a game's day was played after it, once. */
export function markLate(game: GameKey, day: number) {
  const late = load();
  const days = late[game] ?? [];
  if (days.includes(day)) return;
  late[game] = [...days, day];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(late));
  } catch {}
}
