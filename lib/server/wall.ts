/** The wall, on the server: which names go together, and what links them, stay here until they're due. */
import { shuffled } from "../puzzle";
import { LIVES, readWall, type WallRecord, type WallView } from "../wall";
import { pastDays } from "./day";
import { wallOn } from "./schedule";

/** The day's sixteen names in the order they're laid out, each with the group it belongs to. */
export const tilesOn = (day: number) =>
  shuffled(
    wallOn(day).flatMap((g, group) => g.m.map((name, i) => ({ name, group, hidden: g.h?.[i] }))),
    `wall:${day}`,
  );

export function wallView(day: number, record: WallRecord): WallView | null {
  const groups = wallOn(day);
  const tiles = tilesOn(day);
  const clubs = groups.some((g) => g.t.startsWith("Clubs"));
  if (record.started === undefined) {
    return { day, phase: "ready", tiles: [], clubs, groups: [], found: 0, lives: LIVES, score: 0 };
  }

  const found: number[] = [];
  let lives = LIVES;
  let last: number | undefined;
  for (const four of record.fours) {
    // Nothing is picked after the last group's in or the last life's gone, nor from a group that's in
    if (
      found.length === groups.length ||
      lives === 0 ||
      four.some((t) => found.includes(tiles[t].group))
    ) {
      return null;
    }
    last = Math.max(...groups.map((_, g) => four.filter((t) => tiles[t].group === g).length));
    if (last === 4) {
      found.push(tiles[four[0]].group);
      // Three in leaves the fourth with nothing else it could be
      if (found.length === groups.length - 1) {
        found.push(groups.findIndex((_, g) => !found.includes(g)));
      }
    } else if (found.length > 1) lives--;
  }

  const playing = found.length < groups.length && lives > 0 && !record.stopped;
  if (playing && record.links.length) return null;
  const shown = playing ? found : [...found, ...groups.keys().filter((g) => !found.includes(g))];
  const done = !playing && record.links.length === groups.length;
  const had = record.links.filter(Boolean).length;
  const all = found.length === groups.length && had === groups.length;
  return {
    day,
    phase: playing ? "play" : done ? "end" : "link",
    tiles: tiles.map((t) => t.name),
    clubs,
    groups: shown.map((g, i) => {
      // A link is sent once it's been asked for, and with the rest at the end
      const told =
        !playing && (i < record.links.length || (i === record.links.length && record.shown));
      const members = [...tiles.keys()].filter((t) => tiles[t].group === g);
      return {
        tiles: members,
        found: found.includes(g),
        ...(told && { link: groups[g].t }),
        ...(told && groups[g].h && { hidden: members.map((t) => tiles[t].hidden!) }),
        ...(i < record.links.length && { had: record.links[i] }),
      };
    }),
    found: found.length,
    lives,
    ...(last !== undefined && { last }),
    score: found.length + had + (all ? 2 : 0),
    ...(record.took !== undefined && { took: record.took }),
  };
}

/** Points out of ten for each finished day. */
export function wallHistory(past: unknown) {
  const history: Record<string, number> = {};
  for (const [day, record] of pastDays(past, readWall)) {
    const view = wallView(day, record);
    if (view?.phase === "end") history[day] = view.score;
  }
  return history;
}
