import { describe, expect, it, vi } from "vitest";
import { inSquadOn } from "@/lib/names";
import { squadOn, squadPlayer } from "@/lib/server/data";
import { whoView } from "@/lib/server/who";

// Moved on day 10, left on day 20, and signed on day 5
vi.mock("@/data/game/squads.json", () => ({
  default: [
    ["Mover", "Dundee", "MF", "Scotland", "2000-01-01", 8, 1, 10],
    ["Mover", "Hibs", "MF", "Scotland", "2000-01-01", 14, 10],
    ["Leaver", "Celtic", "GK", "Wales", "1995-06-01", 1, 1, 20],
    ["Signing", "Hearts", "FW", "England", "2003-03-03", 9, 5],
    ["Stayer", "Falkirk", "DF", "Ireland", "1998-08-08", 4],
  ],
}));
vi.mock("@/lib/server/schedule", () => ({ whoOn: () => "Leaver" }));

describe("the squads from day to day", () => {
  const names = (day: number) => squadOn(day).map((p) => p.id).toSorted();

  it("are who was there on the day", () => {
    expect(names(1)).toEqual(["Leaver", "Mover", "Stayer"]);
    expect(names(5)).toEqual(["Leaver", "Mover", "Signing", "Stayer"]);
    expect(names(20)).toEqual(["Mover", "Signing", "Stayer"]);
  });

  it("have a player at the club he was at that day, and as he last was once he's gone", () => {
    expect(squadPlayer("Mover", 9)).toMatchObject({ club: "Dundee", shirt: 8 });
    expect(squadPlayer("Mover", 10)).toMatchObject({ club: "Hibs", shirt: 14 });
    expect(squadPlayer("Leaver", 200)).toMatchObject({ club: "Celtic" });
    expect(squadPlayer("Nobody", 1)).toBeUndefined();
  });

  it("mark a day already played as it was played, moves and all", () => {
    const club = (day: number) => whoView(day, { guesses: ["Mover", "Leaver"] })!.lines[0].clues[0].value;
    expect(club(9)).toBe("Dundee");
    expect(club(10)).toBe("Hibs");
    expect(whoView(300, { guesses: ["Leaver"] })).toMatchObject({ found: true, answer: { club: "Celtic" } });
  });

  it("suggest a name only on the days it could be guessed", () => {
    expect([4, 5].map(inSquadOn).map((on) => on({ n: "Signing", f: 5 }))).toEqual([false, true]);
    expect([19, 20].map(inSquadOn).map((on) => on({ n: "Leaver", u: 20 }))).toEqual([true, false]);
    expect(inSquadOn(1)({ n: "Stayer" })).toBe(true);
  });
});
