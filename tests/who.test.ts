import { describe, expect, it } from "vitest";

import { squadOn } from "@/lib/server/data";
import { whoOn } from "@/lib/server/schedule";
import { ageOn, whoHistory, whoView } from "@/lib/server/who";
import { GUESSES, readWho } from "@/lib/who";

const squad = squadOn(1);
const answer = squad.find((p) => p.id === whoOn(1))!;
const others = squad.filter((p) => p !== answer).map((p) => p.id);

describe("Who is it?", () => {
  it("knows how old someone was on the day", () => {
    expect(ageOn("2000-12-22", "2026-12-21")).toBe(25);
    expect(ageOn("2000-12-22", "2026-12-22")).toBe(26);
  });

  it("keeps the answer back until it's over", () => {
    const view = whoView(1, { guesses: others.slice(0, 3) })!;
    expect(view).toMatchObject({ over: false, found: false, left: GUESSES - 3 });
    expect(view.answer).toBeUndefined();
    expect(JSON.stringify(view)).not.toContain(answer.id);
  });

  it("marks every clue right for the right player", () => {
    const view = whoView(1, { guesses: [others[0], answer.id] })!;
    expect(view.lines[1].clues.every((c) => c.state === "right" && !c.arrow)).toBe(true);
    expect(view).toMatchObject({
      over: true,
      found: true,
      answer: { name: answer.id, club: answer.club },
    });
  });

  it("points a number towards the answer", () => {
    const older = squad.find(
      (p) => ageOn(p.born, "2026-12-20") > ageOn(answer.born, "2026-12-20"),
    )!;
    const age = whoView(1, { guesses: [older.id] })!.lines[0].clues.find((c) => c.label === "age")!;
    expect(age.arrow).toBe("down");
  });

  it("ends after the last guess, or when they give up", () => {
    expect(whoView(1, { guesses: others.slice(0, GUESSES) })).toMatchObject({
      over: true,
      found: false,
      left: 0,
    });
    expect(whoView(1, { guesses: [], ended: true })).toMatchObject({ over: true, found: false });
  });

  it("turns away a record that couldn't have happened", () => {
    expect(whoView(1, { guesses: ["Nobody At All"] })).toBeNull();
    expect(whoView(1, { guesses: [others[0], others[0]] })).toBeNull();
    expect(readWho({ guesses: others.slice(0, GUESSES + 1) })).toBeNull();
    expect(readWho({ guesses: [1] })).toBeNull();
    expect(readWho("x")).toBeNull();
  });

  it("scores a finished day by the guess it was found on", () => {
    expect(whoHistory({ 1: { guesses: [others[0], answer.id] } })).toEqual({ 1: 2 });
    expect(whoHistory({ 1: { guesses: [], ended: true } })).toEqual({ 1: null });
    expect(whoHistory({ 1: { guesses: [others[0]] } })).toEqual({});
  });
});
