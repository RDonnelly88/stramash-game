import { describe, expect, it } from "vitest";

import { readChallenge, shareChallenge, verdict } from "@/lib/challenge";
import { GAMES, GAME_KEYS, type GameKey } from "@/lib/records";

const open = (game: GameKey, day: number, query: string) =>
  readChallenge(game, day, new URLSearchParams(query));

describe("a challenge", () => {
  it("comes back out of its own link, whatever the game and the score", () => {
    for (const game of GAME_KEYS) {
      const { least, most, fewer } = GAMES[game].scores;
      for (const score of [least, most, ...(fewer ? [null] : [])]) {
        const url = new URL(shareChallenge(game, 12, score, "https://a.test").split("\n").at(-1)!);
        expect(url.pathname).toBe(GAMES[game].href);
        expect(readChallenge(game, 12, url.searchParams)).toEqual({ score });
      }
    }
  });

  it("says how they did, and dares somebody else", () => {
    expect(shareChallenge("grid", 12, 7, "https://a.test")).toBe(
      "Stramash #12 · The grid 7/9\nBeat my score.\nhttps://a.test/grid?day=12&beat=7",
    );
    expect(shareChallenge("who", 12, null, "https://a.test")).toBe(
      "Stramash #12 · Who is it? X/8\nIt beat me. Can you get it?\nhttps://a.test/?day=12&beat=x",
    );
  });

  it("is only for the day it was set on", () => {
    expect(open("grid", 12, "day=12&beat=7")).toEqual({ score: 7 });
    expect(open("grid", 13, "day=12&beat=7")).toBeNull();
    expect(open("grid", 12, "beat=7")).toBeNull();
  });

  it("isn't taken with a score nobody could get", () => {
    for (const beat of ["10", "-1", "7.5", "1e0", " 7", "", "x", "seven", "<b>7</b>"]) {
      expect(open("grid", 12, `day=12&beat=${encodeURIComponent(beat)}`), beat).toBeNull();
    }
    expect(open("who", 12, "day=12&beat=0")).toBeNull();
    expect(open("who", 12, "day=12&beat=9")).toBeNull();
    expect(open("grid", 12, "day=12")).toBeNull();
  });
});

describe("who came out on top", () => {
  it("is whoever has more, or whoever needed fewer guesses", () => {
    expect(verdict("grid", 7, 5)).toBe("won");
    expect(verdict("grid", 5, 7)).toBe("lost");
    expect(verdict("who", 2, 5)).toBe("won");
    expect(verdict("who", 5, 2)).toBe("lost");
    expect(verdict("wall", 6, 6)).toBe("drew");
  });

  it("is anybody who found the player, over somebody who didn't", () => {
    expect(verdict("who", 8, null)).toBe("won");
    expect(verdict("who", null, 8)).toBe("lost");
    expect(verdict("who", null, null)).toBe("drew");
  });
});
