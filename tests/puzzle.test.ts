import { describe, expect, it } from "vitest";

import { dateOfDay, dayNumber, londonDate, rounds, shuffled, untilTomorrow } from "@/lib/puzzle";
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
