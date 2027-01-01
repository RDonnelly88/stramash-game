import { describe, expect, it } from "vitest";

import {
  GAMES,
  GAME_KEYS,
  byDay,
  shareDay,
  shareGame,
  shareLink,
  stats,
  streak,
  type GameKey,
  type History,
} from "@/lib/records";
import { emoji } from "@/lib/squares";

const history = (...days: [number, number | null][]): History => new Map(days);
const value = (game: GameKey, days: History, label: string, today = 3, late?: Set<number>) =>
  stats(game, days, today, late).find((s) => s.label === label)?.value;

describe("a streak", () => {
  it("counts back from today, or from yesterday while today's still to play", () => {
    const days = history([2, 5], [3, 9]);
    expect([3, 4, 5].map((today) => streak(days, today))).toEqual([2, 2, 0]);
  });

  it("is broken by a day missed, not by a day lost", () => {
    expect(streak(history([1, 4], [3, 2]), 3)).toBe(1);
    expect(streak(history([1, 4], [2, null], [3, 2]), 3)).toBe(3);
  });

  it("leaves out a day caught up on later", () => {
    const days = history([1, 4], [2, 9], [3, 6]);
    expect(streak(days, 3, new Set([2]))).toBe(1);
    expect(streak(days, 3, new Set([1]))).toBe(2);
    expect(streak(days, 4, new Set([3]))).toBe(0);
  });

  it("is nothing for someone new", () => {
    expect(streak(history(), 1)).toBe(0);
  });
});

describe("a game's stats", () => {
  it("are days played, the streak, and two of its own", () => {
    expect(stats("grid", history([3, 4], [4, 6], [5, 8]), 5)).toEqual([
      { label: "Played", value: 3 },
      { label: "Streak", value: 3 },
      { label: "Perfect", value: 0 },
      { label: "Average", value: "6.0" },
    ]);
  });

  it("count a player never found as played, but not towards the average", () => {
    const days = history([1, 2], [2, null], [3, 5]);
    expect(value("who", days, "Played")).toBe(3);
    expect(value("who", days, "Found")).toBe(2);
    expect(value("who", days, "Average")).toBe("3.5");
  });

  it("count a day caught up on towards everything but the streak", () => {
    const days = history([1, 4], [2, 15], [3, 6]);
    expect(value("sequences", days, "Played", 3, new Set([2]))).toBe(3);
    expect(value("sequences", days, "Best", 3, new Set([2]))).toBe(15);
    expect(value("sequences", days, "Streak", 3, new Set([2]))).toBe(1);
  });

  it("count nothing scored as a score", () => {
    expect(value("vowels", history([1, 0], [2, 4]), "Average")).toBe("2.0");
    expect(value("vowels", history([1, 0]), "Best")).toBe(0);
  });

  it("only call a full grid perfect", () => {
    expect(value("grid", history([1, 9], [2, 8], [3, 9]), "Perfect")).toBe(2);
  });

  it("show a dash where there's nothing to go on", () => {
    for (const game of GAME_KEYS) expect(value(game, history(), "Average"), game).toBe("–");
  });

  it("read the server's marking, whose days come as text", () => {
    expect(byDay({ 2: 7, 10: null })).toEqual(history([2, 7], [10, null]));
    expect(byDay(undefined).size).toBe(0);
  });
});

describe("a day's mark", () => {
  it("stands out for a good one, and says when a player was never found", () => {
    expect(GAMES.who.mark(1)).toEqual({ text: "#1", tone: "top" });
    expect(GAMES.who.mark(8)).toEqual({ text: "#8", tone: "done" });
    expect(GAMES.who.mark(null)).toEqual({ text: "✗", tone: "miss" });
    expect([GAMES.grid.mark(9).tone, GAMES.grid.mark(8).tone]).toEqual(["top", "done"]);
    expect([GAMES.sequences.mark(9).tone, GAMES.sequences.mark(8).tone]).toEqual(["top", "done"]);
  });
});

describe("what's shared", () => {
  it("is one game's result, its squares, and where to play", () => {
    const squares = emoji([["wrong", "right"], ["near"]]);
    expect(shareGame("who", 12, 2, squares, "https://example.test")).toBe(
      "Stramash #12 · Who is it? 2/8\n⬜🟩\n🟨\nhttps://example.test",
    );
    expect(shareGame("who", 12, null, "", "x")).toContain("Who is it? X/8");
  });

  it("has an address of its own each day, so a chat app doesn't show an old preview", () => {
    expect(shareLink("https://example.test", "/wall", 2)).toBe("https://example.test/wall?s=2");
    expect(shareLink("https://example.test", "/", 3)).toBe("https://example.test/?s=3");
  });

  it("has a line for each game finished, in the games' order, and none for the rest", () => {
    expect(
      shareDay(4, { vowels: 11, who: null, sequences: 8 }, "https://example.test").split("\n"),
    ).toEqual([
      "Stramash #4",
      "Who is it? X/8",
      "Sequences 8/15",
      "Missing vowels 11 right",
      "https://example.test",
    ]);
  });
});
