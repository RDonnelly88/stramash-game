import type { Route } from "next";

import { GAMES, type GameKey } from "./records";

/*
 * A finished game, handed to somebody else to beat. Nobody's scores are kept anywhere, so the one to beat
 * travels in the link, with the day it was for. Anybody can write a link, so one that says a score the game
 * can't give isn't a challenge.
 */
type Score = number | null;
export type Challenge = { score: Score };

/** How a link says somebody never found the player. */
const NEVER = "x";

/** The score to beat in a game page's address, if there's one for the day being played. */
export function readChallenge(
  game: GameKey,
  day: number,
  query: { get: (name: string) => string | null },
): Challenge | null {
  const { least, most, fewer } = GAMES[game].scores;
  const beat = query.get("beat");
  if (beat === null || query.get("day") !== String(day)) return null;
  if (beat === NEVER) return fewer ? { score: null } : null;
  const score = /^\d{1,2}$/.test(beat) ? Number(beat) : -1;
  return score >= least && score <= most ? { score } : null;
}

/** Opens the same day, whenever it's followed. */
const challengeLink = (origin: string, href: Route, day: number, score: Score) =>
  `${origin}${href}?day=${day}&beat=${score ?? NEVER}`;

/** The message that goes with it. It gives the score away and nothing else. */
export const shareChallenge = (game: GameKey, day: number, score: Score, origin: string) => {
  const { title, href, result } = GAMES[game];
  return [
    `Stramash #${day} · ${title} ${result(score)}`,
    score === null ? "It beat me. Can you get it?" : "Beat my score.",
    challengeLink(origin, href, day, score),
  ].join("\n");
};

/** Who came out on top. Never finding the player loses to finding them on any guess. */
export function verdict(game: GameKey, mine: Score, theirs: Score): "won" | "lost" | "drew" {
  const worth = (s: Score) => (s === null ? -Infinity : GAMES[game].scores.fewer ? -s : s);
  if (worth(mine) === worth(theirs)) return "drew";
  return worth(mine) > worth(theirs) ? "won" : "lost";
}
