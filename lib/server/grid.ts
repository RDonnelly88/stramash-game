/** The grid, on the server: who fits a square stays here until the day is over. */
import { CLUBS } from "../clubs";
import {
  SHOTS,
  SIZE,
  SQUARES,
  readGrid,
  wholeCareers,
  type GridRecord,
  type GridView,
} from "../grid";
import { playerById, players, type Player } from "./data";
import { pastDays } from "./day";
import { gridOn } from "./schedule";

/** The clubs a player counts for on a day's grid. */
const clubsOf = (p: Player, day: number) =>
  wholeCareers(day) ? [...p.clubs, ...p.before.clubs].toSorted((a, b) => a - b) : p.clubs;
const has = (p: Player, club: number, day: number) =>
  p.clubs.includes(club) || (wholeCareers(day) && p.before.clubs.includes(club));
/** Played for them, or may have: the records don't settle it, or there's no record of where he was before. */
const might = (p: Player, club: number, day: number) =>
  has(p, club, day) ||
  p.unsure.includes(club) ||
  (wholeCareers(day) && (p.before.noRecord || p.before.unsure.includes(club)));

export function clubsAt(day: number, square: number): [number, number] {
  const { rows, cols } = gridOn(day);
  return [rows[Math.floor(square / SIZE)], cols[square % SIZE]];
}

/** Everyone who fits a square, the most games first. */
export const fits = (day: number, square: number) => {
  const [r, c] = clubsAt(day, square);
  return players
    .filter((p) => has(p, r, day) && has(p, c, day))
    .toSorted((a, b) => b.apps - a.apps);
};

export function gridView(day: number, record: GridRecord): GridView | null {
  const { rows, cols } = gridOn(day);
  const placed: (Player | null)[] = new Array(SQUARES).fill(null);
  let left = SHOTS;
  let last: GridView["last"];
  let refused = false;
  for (const [i, { square, player: id }] of record.shots.entries()) {
    const player = playerById.get(id);
    // Each player goes in once, and a full square is full
    if (!player || placed[square] || placed.includes(player)) return null;
    const [r, c] = clubsAt(day, square);
    const verdict =
      has(player, r, day) && has(player, c, day)
        ? "in"
        : might(player, r, day) && might(player, c, day)
          ? "unsure"
          : "out";
    last = { name: player.name, verdict, clubs: clubsOf(player, day).map((k) => CLUBS[k]) };
    if (verdict === "unsure") {
      // Only the shot just taken can be handed back; one kept from before would have been
      if (i === record.shots.length - 1) refused = true;
      continue;
    }
    left--;
    if (verdict === "in") placed[square] = player;
  }
  const score = placed.filter(Boolean).length;
  const over = left === 0 || score === SQUARES || record.ended === true;
  return {
    day,
    rows: rows.map((k) => CLUBS[k]),
    cols: cols.map((k) => CLUBS[k]),
    squares: placed.map((p, i) => {
      const all = fits(day, i);
      return {
        player: p?.id ?? null,
        name: p?.name ?? null,
        fit: all.length,
        ...(over && { who: all.map((x) => x.name) }),
      };
    }),
    left,
    score,
    over,
    ...(last && { last }),
    ...(refused && { refused }),
  };
}

/** Squares filled on each finished day. */
export function gridHistory(past: unknown) {
  const history: Record<string, number> = {};
  for (const [day, record] of pastDays(past, readGrid)) {
    const view = gridView(day, record);
    if (view?.over) history[day] = view.score;
  }
  return history;
}
