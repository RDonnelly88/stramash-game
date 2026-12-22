import { describe, expect, it } from "vitest";
import { readLate } from "@/lib/late";
import { dateOfDay, dayNumber, londonDate, rounds, shuffled, untilTomorrow } from "@/lib/puzzle";
import { byDay, shareDay, shareGame, stats, streak } from "@/lib/records";
import { dayFor, pastDays } from "@/lib/server/day";

describe("the day", () => {
  it("turns over at midnight in Scotland, summer and winter", () => {
    expect(londonDate(new Date("2027-01-10T23:59:00Z"))).toBe("2027-01-10");
    expect(londonDate(new Date("2027-07-10T23:01:00Z"))).toBe("2027-07-11");
    expect(untilTomorrow(new Date("2027-01-10T22:30:00Z"))).toBe("1h 30m");
    expect(untilTomorrow(new Date("2027-07-10T22:30:00Z"))).toBe("0h 30m");
  });

  it("counts from launch and back again", () => {
    expect(dateOfDay(dayNumber("2027-03-28"))).toBe("2027-03-28");
    expect(dayNumber("2027-03-29") - dayNumber("2027-03-28")).toBe(1);
  });

  it("is never one still to come", () => {
    expect(dayFor(9, 5)).toBe(5);
    expect(dayFor(3, 5)).toBe(3);
    expect(dayFor("3", 5)).toBe(5);
    expect(dayFor(-1, 5)).toBe(1);
  });

  it("takes only days that have come round from a browser's records", () => {
    const days = pastDays({ 1: "a", 5: "b", 6: "c", x: "d", "1.5": "e" }, (v) => v as string, 5);
    expect([...days.keys()]).toEqual([5, 1]);
  });
});

describe("shuffling", () => {
  const LETTERS = "abcdefghij".split("");
  it("deals everything once before anything twice", () => {
    const deal = rounds(LETTERS, "salt");
    const twenty = Array.from({ length: 20 }, () => deal.next().value!);
    expect(new Set(twenty.slice(0, 10)).size).toBe(10);
    expect(new Set(twenty.slice(10)).size).toBe(10);
    expect(twenty.slice(0, 10)).not.toEqual(twenty.slice(10));
  });

  it("gives the same order for the same seed, and a well-mixed one", () => {
    expect(shuffled(LETTERS, "x")).toEqual(shuffled(LETTERS, "x"));
    // How often each letter comes first over many seeds: none much more than its share
    const firsts = new Map<string, number>();
    for (let i = 0; i < 2000; i++) {
      const [first] = shuffled(LETTERS, `seed ${i}`);
      firsts.set(first, (firsts.get(first) ?? 0) + 1);
    }
    expect(Math.max(...firsts.values())).toBeLessThan(300);
    expect(Math.min(...firsts.values())).toBeGreaterThan(110);
  });
});

describe("a player's record", () => {
  it("runs a streak back from today, or yesterday if today's to play", () => {
    expect(streak(byDay({ 3: 1, 4: 2, 5: 3 }), 5)).toBe(3);
    expect(streak(byDay({ 3: 1, 4: 2 }), 5)).toBe(2);
    expect(streak(byDay({ 3: 1 }), 5)).toBe(0);
  });

  it("leaves days caught up on out of the streak but in the rest", () => {
    const history = byDay({ 3: 4, 4: 6, 5: 8 });
    expect(streak(history, 5, new Set([4]))).toBe(1);
    expect(stats("grid", history, 5, new Set([4]))).toEqual([
      { label: "Played", value: 3 },
      { label: "Streak", value: 1 },
      { label: "Perfect", value: 0 },
      { label: "Average", value: "6.0" },
    ]);
  });

  it("counts a player never found as played but not in the average", () => {
    expect(stats("who", byDay({ 1: null, 2: 4 }), 2).map((s) => s.value)).toEqual([2, 2, 1, "4.0"]);
  });

  it("reads as a message that names nobody", () => {
    expect(shareGame("wall", 3, 8, "🟩🟨", "https://x/wall")).toBe("Stramash #3 · The wall 8/10\n🟩🟨\nhttps://x/wall");
    expect(shareDay(3, { who: null, vowels: 12 }, "https://x")).toBe("Stramash #3\nWho is it? X/8\nMissing vowels 12 right\nhttps://x");
  });

  it("ignores anything odd left in storage", () => {
    expect(readLate('{"grid":[1,2.5,"3",4]}')).toEqual({ grid: [1, 4] });
    expect(readLate("[1]")).toEqual({});
    expect(readLate("nonsense")).toEqual({});
  });
});
