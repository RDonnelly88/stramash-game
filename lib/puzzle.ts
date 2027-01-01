/** Day 1. Everyone gets the same games on the same day, so the puzzle has one starting point. */
const LAUNCH = "2026-12-22";

const DAY_MS = 86_400_000;

/** Today's date in Scotland. The puzzle turns over at midnight there, wherever the player is. */
export function londonDate(now: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/** Which puzzle a date gets: 1 on launch day, counting up a day at a time. */
export function dayNumber(date: string) {
  return (
    Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${LAUNCH}T00:00:00Z`)) / DAY_MS) + 1
  );
}

export function dateOfDay(day: number) {
  return new Date(Date.parse(`${LAUNCH}T00:00:00Z`) + (day - 1) * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

/** How long until the next puzzle, as "5h 12m". */
export function untilTomorrow(now: Date) {
  const today = londonDate(now);
  // London is UTC or one hour ahead, so midnight there is at most an hour off midnight UTC; step forward until the date turns
  let next = Date.parse(`${today}T00:00:00Z`) + DAY_MS - 60 * 60_000;
  while (londonDate(new Date(next)) === today) next += 60_000;
  const minutes = Math.max(1, Math.ceil((next - now.getTime()) / 60_000));
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/**
 * A small, stable hash, so a shuffle comes out the same everywhere: FNV-1a,
 * then a stir. Without the stir, texts that differ only in their last letter
 * come out in almost the same order as each other.
 */
export function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * The keys shuffled again and again, a different order each time round.
 * Everything comes up once before anything comes up twice, so nothing
 * dominates a week or is left out for months.
 */
export function* rounds(keys: string[], salt: string) {
  for (let round = 0; ; round++) {
    yield* keys.toSorted(
      (a, b) => hash(`${salt}:${round}:${a}`) - hash(`${salt}:${round}:${b}`) || a.localeCompare(b),
    );
  }
}

/** A list in an order that depends only on the seed. */
export const shuffled = <T>(items: readonly T[], seed: string) =>
  items
    .map((item, i) => ({ item, at: hash(`${seed}:${i}`) }))
    .toSorted((a, b) => a.at - b.at)
    .map((x) => x.item);
