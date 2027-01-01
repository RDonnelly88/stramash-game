import { describe, expect, it } from "vitest";

import { wallOn } from "@/lib/server/schedule";
import { tilesOn, wallHistory, wallView } from "@/lib/server/wall";
import { LIVES, MAX, readWall, type WallRecord } from "@/lib/wall";

const DAY = 1;
const tiles = tilesOn(DAY);
const group = (g: number) => [...tiles.keys()].filter((t) => tiles[t].group === g);
const play = (record: Partial<WallRecord>) =>
  wallView(DAY, { started: 1, fours: [], links: [], ...record });
/** Four that are wrong by so many. */
const wrong = (right: number, from = 2, others = 3) => [
  ...group(from).slice(0, right),
  ...group(others).slice(0, 4 - right),
];

describe("the wall", () => {
  it("shows nothing until the clock starts", () => {
    const view = wallView(DAY, { fours: [], links: [] })!;
    expect(view).toMatchObject({ phase: "ready", tiles: [], groups: [] });
  });

  it("says how close a wrong four was, however many are in", () => {
    expect(play({ fours: [wrong(3)] })).toMatchObject({ last: 3, found: 0, lives: LIVES });
    expect(play({ fours: [wrong(2)] })).toMatchObject({ last: 2 });
    expect(play({ fours: [[0, 1, 2, 3].map((g) => group(g)[0])] })).toMatchObject({ last: 1 });
  });

  it("gives any number of goes until two groups are in, then three lives", () => {
    const misses = [wrong(3), wrong(2), wrong(1), wrong(3), wrong(2)];
    expect(play({ fours: misses })).toMatchObject({ phase: "play", lives: LIVES });
    const two = [...misses, group(0), group(1)];
    expect(play({ fours: [...two, wrong(3), wrong(2)] })).toMatchObject({
      phase: "play",
      found: 2,
      lives: 1,
    });
    expect(play({ fours: [...two, wrong(3), wrong(2), wrong(3)] })).toMatchObject({
      phase: "link",
      found: 2,
      lives: 0,
    });
  });

  it("fills in the last group once three are in", () => {
    expect(play({ fours: [group(0), group(1), group(2)] })).toMatchObject({
      phase: "link",
      found: 4,
    });
  });

  it("keeps each link back until it's asked for", () => {
    const links = wallOn(DAY).map((g) => g.t);
    const playing = JSON.stringify(play({ fours: [group(0)] }));
    for (const link of links) expect(playing).not.toContain(link);
    const fours = [group(0), group(1), group(2)];
    expect(play({ fours })!.groups.some((g) => g.link)).toBe(false);
    expect(play({ fours, shown: true })!.groups.map((g) => g.link)).toEqual([
      links[0],
      undefined,
      undefined,
      undefined,
    ]);
    expect(play({ fours, links: [true], shown: true })!.groups.map((g) => g.link)).toEqual([
      links[0],
      links[1],
      undefined,
      undefined,
    ]);
  });

  it("scores a point a group, a point a link, and two for the lot", () => {
    const fours = [group(0), group(1), group(2)];
    expect(play({ fours, links: [true, true, true, true] })).toMatchObject({
      phase: "end",
      score: MAX,
    });
    expect(play({ fours, links: [true, false, true, true] })).toMatchObject({
      phase: "end",
      score: 7,
    });
    expect(
      play({ fours: [group(3)], stopped: true, links: [true, true, true, true] }),
    ).toMatchObject({ found: 1, score: 5 });
  });

  it("turns away a record that couldn't have happened", () => {
    expect(play({ fours: [group(0), group(0)] })).toBeNull();
    expect(play({ fours: [], links: [true] })).toBeNull();
    expect(readWall({ fours: [[1, 1, 2, 3]], links: [] })).toBeNull();
    expect(readWall({ fours: [[1, 2, 3, 16]], links: [] })).toBeNull();
  });

  it("counts a day only once its links are answered", () => {
    const done = {
      started: 1,
      fours: [group(0), group(1), group(2)],
      links: [true, true, true, true],
    };
    expect(wallHistory({ [DAY]: done })).toEqual({ [DAY]: MAX });
    expect(wallHistory({ [DAY]: { ...done, links: [true] } })).toEqual({});
  });
});
