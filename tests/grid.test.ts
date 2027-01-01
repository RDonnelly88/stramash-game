import { describe, expect, it } from "vitest";

import { SHOTS, SQUARES, readGrid } from "@/lib/grid";
import { players } from "@/lib/server/data";
import { clubsAt, fits, gridHistory, gridView } from "@/lib/server/grid";

import { solveGrid } from "./solve";

const DAY = 1;
const misfits = (square: number) => {
  const [r, c] = clubsAt(DAY, square);
  return players
    .filter((p) => ![r, c].every((k) => p.clubs.includes(k) || p.unsure.includes(k)))
    .map((p) => p.id);
};

describe("the grid", () => {
  it("puts in a player who had both clubs", () => {
    const player = fits(DAY, 0)[0];
    const view = gridView(DAY, { shots: [{ square: 0, player: player.id }] })!;
    expect(view.squares[0].name).toBe(player.name);
    expect(view).toMatchObject({ left: SHOTS - 1, score: 1, over: false, last: { verdict: "in" } });
  });

  it("costs a shot for one who didn't, and says which clubs he had", () => {
    const [id] = misfits(0);
    const view = gridView(DAY, { shots: [{ square: 0, player: id }] })!;
    expect(view).toMatchObject({ left: SHOTS - 1, score: 0, last: { verdict: "out" } });
    expect(view.last!.clubs.length).toBe(players.find((p) => p.id === id)!.clubs.length);
  });

  it("hands back a shot the records can't settle", () => {
    // A day whose grid has a square that someone may or may not fit
    const cases = Array.from({ length: 365 }, (_, i) => i + 1).flatMap((day) =>
      Array.from({ length: SQUARES }, (_, square) => square).flatMap((square) => {
        const pair = clubsAt(day, square);
        const doubt = players.find(
          (p) =>
            p.unsure.some((u) => pair.includes(u)) &&
            pair.every((k) => p.clubs.includes(k) || p.unsure.includes(k)),
        );
        return doubt ? [{ day, square, player: doubt.id }] : [];
      }),
    );
    expect(cases.length).toBeGreaterThan(0);
    const [{ day, ...shot }] = cases;
    expect(gridView(day, { shots: [shot] })).toMatchObject({
      refused: true,
      left: SHOTS,
      last: { verdict: "unsure" },
    });
  });

  it("counts a whole career from day 3, and leaves the days before as they were", () => {
    const paton = players.find((p) => p.id === "Paul Paton")!;
    const [thistle, united] = [10, 3];
    expect([paton.clubs.includes(thistle), paton.before.clubs]).toEqual([false, [thistle]]);
    const square = (day: number) =>
      Array.from({ length: SQUARES }, (_, i) => i).find(
        (i) =>
          clubsAt(day, i)
            .toSorted((a, b) => a - b)
            .join() === `${united},${thistle}`,
      );
    const shoot = (day: number) =>
      gridView(day, { shots: [{ square: square(day)!, player: paton.id }] })!;
    // Day 2 had this very square
    expect(shoot(2)).toMatchObject({
      score: 0,
      left: SHOTS - 1,
      last: { verdict: "out", clubs: ["Dundee United", "Falkirk", "St Johnstone"] },
    });
    const later = Array.from({ length: 363 }, (_, i) => i + 3).find(
      (day) => square(day) !== undefined,
    )!;
    expect(shoot(later)).toMatchObject({ score: 1, last: { verdict: "in" } });
  });

  it("never costs a shot for a player with no career record", () => {
    const player = players.find((p) => p.before.noRecord && !fits(3, 0).includes(p))!;
    expect(gridView(3, { shots: [{ square: 0, player: player.id }] })).toMatchObject({
      refused: true,
      left: SHOTS,
      last: { verdict: "unsure" },
    });
    expect(gridView(2, { shots: [{ square: 0, player: player.id }] })).toMatchObject({
      left: SHOTS - 1,
      last: { verdict: "out" },
    });
  });

  it("says who'd have fitted only once it's over", () => {
    expect(gridView(DAY, { shots: [] })!.squares.some((s) => s.who)).toBe(false);
    const view = gridView(DAY, { shots: [], ended: true })!;
    expect(view.squares.every((s) => s.who!.length === s.fit)).toBe(true);
  });

  it("won't take a player twice, a full square, or nobody", () => {
    const [a, b] = fits(DAY, 0).map((p) => p.id);
    expect(
      gridView(DAY, {
        shots: [
          { square: 0, player: a },
          { square: 1, player: a },
        ],
      }),
    ).toBeNull();
    expect(
      gridView(DAY, {
        shots: [
          { square: 0, player: a },
          { square: 0, player: b },
        ],
      }),
    ).toBeNull();
    expect(gridView(DAY, { shots: [{ square: 0, player: "Nobody" }] })).toBeNull();
    expect(readGrid({ shots: [{ square: 9, player: a }] })).toBeNull();
  });

  it("scores a finished day by the squares filled", () => {
    const shots = solveGrid(DAY).map((player, square) => ({ square, player }));
    expect(gridHistory({ [DAY]: { shots } })).toEqual({ [DAY]: SQUARES });
    expect(gridHistory({ [DAY]: { shots: shots.slice(0, 2) } })).toEqual({});
  });
});
