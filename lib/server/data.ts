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
type SquadRow = [name: string, club: string, role: string, nation: string, born: string, shirt: number];

export type Player = { id: string; name: string; clubs: number[]; apps: number; hint: string; unsure: number[] };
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

/** The Premiership squads. */
export const squad: SquadPlayer[] = (SQUADS as unknown as SquadRow[]).map(([id, club, role, nation, born, shirt]) => ({ id, club, role, nation, born, shirt }));

/** The walls in the order they're played, each proven to have one answer by `pipeline/walls.py`. */
export const walls = WALLS as Group[][];

/** How well the player data is backed up, for the page about it. */
export const pairs = PAIRS;

export const playerById = new Map(players.map((p) => [p.id, p]));
export const squadById = new Map(squad.map((p) => [p.id, p]));
