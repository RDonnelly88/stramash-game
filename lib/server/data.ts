/**
 * What the games are drawn from and marked against. Only the server's code
 * takes from here: the answers never go to the browser before they're due.
 */
import PAIRS from "../../data/game/pairs.json" with { type: "json" };
import PLAYERS from "../../data/game/players.json" with { type: "json" };
import SQUADS from "../../data/game/squads.json" with { type: "json" };
import WALLS from "../../data/game/walls.json" with { type: "json" };
import { idOf } from "../names";

type PlayerRow = [name: string, clubs: number[], apps: number, hint: string, alias: string, unsure: number[]];
/** The days a row held for: from `from`, or always, until the day before `until`, or still. `pipeline/refresh_squads.py` writes them. */
type SquadRow = [name: string, club: string, role: string, nation: string, born: string, shirt: number, from?: number, until?: number];

export type Player = { id: string; name: string; clubs: number[]; apps: number; hint: string; unsure: number[] };
/** `born` is empty where the birthday isn't known: he can be guessed, but is never the answer. */
export type SquadPlayer = { id: string; club: string; role: string; nation: string; born: string; shirt: number };
/** A group on a wall: its link, its four, and where the link is hidden in a name, the part it's hidden in. */
type Group = { t: string; m: string[]; h?: string[] };

/** Everyone who has played for one of the clubs since 2013, by the clubs they played for. */
export const players: Player[] = (PLAYERS as unknown as PlayerRow[]).map(([name, clubs, apps, hint, , unsure]) => ({
  id: idOf({ n: name, h: hint }),
  name,
  clubs,
  apps,
  hint,
  unsure,
}));

const spells = (SQUADS as unknown as SquadRow[]).map(([id, club, role, nation, born, shirt, from = 1, until = Infinity]) => ({
  player: { id, club, role, nation, born, shirt },
  from,
  until,
}));
const spellsOf = Map.groupBy(spells, (s) => s.player.id);

/** The Premiership squads as they stood on a day. */
export const squadOn = (day: number): SquadPlayer[] => spells.filter((s) => s.from <= day && day < s.until).map((s) => s.player);

/** A player as they were on a day, so a move doesn't change how an earlier day is marked. Someone not in a squad that day is as they last were. */
export function squadPlayer(id: string, day: number): SquadPlayer | undefined {
  const theirs = spellsOf.get(id);
  return (theirs?.find((s) => s.from <= day && day < s.until) ?? theirs?.at(-1))?.player;
}

/** The walls in the order they're played, each proven to have one answer by `pipeline/walls.py`. */
export const walls = WALLS as Group[][];

/** How well the player data is backed up, for the page about it. */
export const pairs = PAIRS;

export const playerById = new Map(players.map((p) => [p.id, p]));
