/**
 * What the server takes from a request: which day, and a player's own record
 * of earlier days. The day is the server's to decide, by the date in London.
 * A browser can ask for an earlier day (a page left open over midnight
 * finishes the day it started, and stats look back), but never a later one,
 * however its clock is set.
 */
import { dayNumber, londonDate } from "../puzzle";

const today = () => dayNumber(londonDate(new Date()));

/** The day a request is about: the one it asks for, if that's come round yet, otherwise today. */
export function dayFor(asked: unknown, now = today()) {
  const day = typeof asked === "number" && Number.isInteger(asked) ? asked : now;
  return Math.max(1, Math.min(day, now));
}

/** How far back a request's stats look. Far more days than anyone has played; it caps the work one request can ask for. */
const PAST_DAYS = 400;

/** Earlier days a request sent, keyed by day number: only real days that have come round, the most recent first. */
export function pastDays<T>(
  past: unknown,
  read: (record: unknown) => T | null,
  now = today(),
): Map<number, T> {
  const days = new Map<number, T>();
  if (!past || typeof past !== "object") return days;
  const keys = Object.keys(past)
    .map(Number)
    .filter((d) => Number.isInteger(d) && d >= 1 && d <= now)
    .toSorted((a, b) => b - a)
    .slice(0, PAST_DAYS);
  for (const day of keys) {
    const record = read((past as Record<string, unknown>)[day]);
    if (record !== null) days.set(day, record);
  }
  return days;
}

/** A request's body as an object, or null for anything that isn't one. */
export async function body(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const json: unknown = await request.json();
    return json && typeof json === "object" && !Array.isArray(json)
      ? (json as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export const badRequest = () =>
  Response.json({ error: "That request didn't make sense." }, { status: 400 });

/** Every answer depends on the day and the player's own guesses, so none is kept by a browser or a CDN. */
export const fresh = (data: unknown) =>
  Response.json(data, { headers: { "Cache-Control": "no-store" } });
