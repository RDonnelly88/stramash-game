import { badRequest, body, dayFor, fresh } from "@/lib/server/day";
import { MARKERS } from "@/lib/server/games";

/** My stats and Past days: every game's saved days in, each one's finished days marked out. */
export async function POST(request: Request) {
  const asked = await body(request);
  if (!asked) return badRequest();
  const past = (asked.past && typeof asked.past === "object" ? asked.past : {}) as Record<
    string,
    unknown
  >;
  return fresh({
    day: dayFor(undefined),
    games: Object.fromEntries(
      Object.entries(MARKERS).map(([game, { history }]) => [game, history(past[game])]),
    ),
  });
}
