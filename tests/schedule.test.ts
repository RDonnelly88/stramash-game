import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import SCHEDULE from "@/data/game/schedule.json" with { type: "json" };
import { fold, idOf, type Named } from "@/lib/names";
import { players, squadById, walls } from "@/lib/server/data";
import { fits } from "@/lib/server/grid";
import { cluesOn } from "@/lib/server/vowels";
import { consonants } from "@/lib/vowels";
import { solveGrid } from "./solve";

const YEAR = Array.from({ length: 365 }, (_, i) => i + 1);

describe("the year of puzzles", () => {
  it("has a puzzle for every game every day", () => {
    for (const list of [SCHEDULE.who, SCHEDULE.grid, SCHEDULE.vowels, walls]) expect(list).toHaveLength(365);
  });

  it("asks for players in the squads, and nobody twice in three months", () => {
    SCHEDULE.who.forEach((id, i) => {
      expect(squadById.has(id), id).toBe(true);
      expect(SCHEDULE.who.slice(Math.max(0, i - 90), i)).not.toContain(id);
    });
  });

  it("has grids that nine players can fill, with six or more for every square", () => {
    for (const day of YEAR) {
      expect(new Set(solveGrid(day)).size).toBe(9);
      for (let i = 0; i < 9; i++) expect(fits(day, i).length).toBeGreaterThanOrEqual(6);
    }
  });

  it("has walls of sixteen different names, never the same wall twice", () => {
    for (const wall of walls) {
      expect(wall).toHaveLength(4);
      expect(new Set(wall.flatMap((g) => g.m)).size).toBe(16);
      for (const g of wall) if (g.h) g.m.forEach((name, i) => expect(fold(name)).toContain(g.h![i]));
    }
    expect(new Set(walls.map((w) => JSON.stringify(w.flatMap((g) => g.m).toSorted()))).size).toBe(walls.length);
  });

  it("has clues with the right letters in them, none twice in a day and none with the real gaps", () => {
    for (const day of YEAR) {
      const clues = cluesOn(day);
      expect(new Set(clues.map((c) => c.a)).size).toBe(clues.length);
      for (const c of clues) {
        expect(c.c.replaceAll(" ", ""), c.a).toBe(consonants(c.a));
        expect(c.c, c.a).not.toBe(fold(c.a).split(" ").map(consonants).filter(Boolean).join(" "));
      }
    }
  });
});

describe("the names sent to the browser", () => {
  const list = (file: string) => JSON.parse(readFileSync(`public/names/${file}.json`, "utf8")) as Named[];

  it("are everyone who can be named, each told apart, and say nothing of their clubs", () => {
    const all = list("all");
    expect(new Set(all.map(idOf)).size).toBe(all.length);
    expect(new Set(all.map(idOf))).toEqual(new Set(players.map((p) => p.id)));
    expect(new Set(list("now").map(idOf))).toEqual(new Set(squadById.keys()));
    for (const p of all) expect(Object.keys(p).every((k) => ["n", "h", "k"].includes(k))).toBe(true);
  });
});
