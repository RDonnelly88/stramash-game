import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { dayStore } from "@/lib/day-store";
import { lateDays, markLate, readLate } from "@/lib/late";
import { STORES } from "@/lib/stores";

/** As much of a browser's storage as the games use. */
function storage(full = false) {
  const kept = new Map<string, string>();
  return {
    get length() {
      return kept.size;
    },
    key: (i: number) => [...kept.keys()][i] ?? null,
    getItem: (k: string) => kept.get(k) ?? null,
    setItem(k: string, v: string) {
      if (full) throw new Error("QuotaExceededError");
      kept.set(k, v);
    },
  };
}

beforeEach(() => vi.stubGlobal("window", { localStorage: storage() }));
afterEach(() => vi.unstubAllGlobals());

describe("the days kept in the browser", () => {
  it("come back as they were saved, each game's apart", () => {
    STORES.who.save(3, { guesses: ["Someone"] });
    STORES.sequences.save(3, { goes: [null, "Hibs"] });
    expect(STORES.who.load(3)).toEqual({ guesses: ["Someone"] });
    expect(STORES.who.load(4)).toBeNull();
    expect(STORES.sequences.stored()).toEqual({ 3: { goes: [null, "Hibs"] } });
  });

  it("aren't mixed up with another game's, even one that looks the same", () => {
    const [one, other] = ["one.", "other."].map((prefix) => dayStore(prefix, (v) => v));
    one.save(1, "a");
    other.save(12, "b");
    expect([one.stored(), other.stored()]).toEqual([{ 1: "a" }, { 12: "b" }]);
  });

  it("leave out anything that isn't a record", () => {
    window.localStorage.setItem("stramash.who.1", "not json");
    window.localStorage.setItem("stramash.who.2", '{"guesses":[1]}');
    window.localStorage.setItem("stramash.who.3", '{"guesses":[]}');
    expect(STORES.who.load(1)).toBeNull();
    expect(STORES.who.stored()).toEqual({ 3: { guesses: [] } });
  });

  it("don't stop a game where storage is full or turned off", () => {
    const store = dayStore("x.", (v) => v);
    vi.stubGlobal("window", { localStorage: storage(true) });
    expect(() => store.save(1, {})).not.toThrow();
    vi.stubGlobal("window", {
      get localStorage() {
        throw new Error("SecurityError");
      },
    });
    expect([store.load(1), store.stored()]).toEqual([null, {}]);
    expect(() => markLate("who", 1)).not.toThrow();
    expect(lateDays("who").size).toBe(0);
  });
});

describe("the days caught up on", () => {
  it("are noted once each, by game", () => {
    markLate("grid", 2);
    markLate("grid", 2);
    markLate("grid", 5);
    markLate("wall", 1);
    expect([...lateDays("grid")]).toEqual([2, 5]);
    expect([...lateDays("wall")]).toEqual([1]);
    expect(lateDays("who").size).toBe(0);
  });

  it("are nothing that isn't a list of real days", () => {
    for (const raw of [null, "not json", "[1, 2]", "3"]) {
      expect(readLate(raw), String(raw)).toEqual({});
    }
    expect(readLate(JSON.stringify({ grid: "2", who: [0, 1.5, -3, "4", 7] }))).toEqual({
      who: [7],
    });
  });
});
