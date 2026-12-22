import type { GameKey } from "@/lib/records";
import { badRequest, body, dayFor, fresh } from "@/lib/server/day";
import { MARKERS } from "@/lib/server/games";

/** A game's day: the player's record of it in, how that leaves things out. */
export async function POST(request: Request, { params }: RouteContext<"/api/play/[game]">) {
  const { game } = await params;
  if (!Object.hasOwn(MARKERS, game)) return new Response(null, { status: 404 });
  const { view, history } = MARKERS[game as GameKey];
  const asked = await body(request);
  if (!asked) return badRequest();
  const day = dayFor(asked.day);
  // A record sent for a day that isn't the one being answered for was of another day's game
  if (asked.day !== day) return fresh({ day });
  const marked = view(day, asked.record);
  return marked ? fresh({ ...marked, history: history(asked.past) }) : badRequest();
}
