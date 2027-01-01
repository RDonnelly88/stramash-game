import { describe, expect, it } from "vitest";

import { SCOTTISH } from "@/lib/clubs";
import { suggest } from "@/lib/names";
import { MAX, POINTS, QUESTIONS, readSequences, sequencesSquares } from "@/lib/sequences";
import { sequencesOn } from "@/lib/server/schedule";
import { sequencesHistory, sequencesView } from "@/lib/server/sequences";

const careers = sequencesOn(1);
const answers = careers.map((q) => q.c[3][0]);
const wrong = SCOTTISH.map((c) => c.n).filter(
  (n) => !careers.some((q) => q.c.some(([club]) => club === n)),
);

describe("Sequences", () => {
  it("shows one club to begin with, and nothing of what's to come", () => {
    const view = sequencesView(1, { goes: [] })!;
    expect(view).toMatchObject({
      score: 0,
      over: false,
      questions: [{ state: "open", points: POINTS[0], goes: 0 }],
    });
    expect(view.questions[0].clubs.map((c) => c.name)).toEqual([
      careers[0].c[0][0],
      undefined,
      undefined,
      undefined,
    ]);
    // The empty ones don't even say when, bar the one to name
    expect(view.questions[0].clubs.map((c) => Boolean(c.years))).toEqual([
      true,
      false,
      false,
      true,
    ]);
    const sent = JSON.stringify(view);
    for (const q of careers) expect(sent).not.toContain(q.p);
  });

  it("gives another club for a wrong one or for asking, then the player, at a point or two less each time", () => {
    const goes = [wrong[0], null, wrong[1]];
    const points = goes.map(
      (_, i) => sequencesView(1, { goes: goes.slice(0, i + 1) })!.questions[0].points,
    );
    expect(points).toEqual(POINTS.slice(1));
    const q = sequencesView(1, { goes })!.questions[0];
    expect(q.clubs.map((c) => c.name)).toEqual([
      ...careers[0].c.slice(0, 3).map(([club]) => club),
      undefined,
    ]);
    expect(q.player).toBe(careers[0].p);
    expect(sequencesView(1, { goes: goes.slice(0, 2) })!.questions[0].player).toBeUndefined();
  });

  it("goes on to the next once one's settled, right or missed", () => {
    const view = sequencesView(1, { goes: [null, answers[0], null, null, null, null] })!;
    expect(view.questions.map((q) => [q.state, q.points])).toEqual([
      ["right", POINTS[1]],
      ["missed", 0],
      ["open", POINTS[0]],
    ]);
    expect(view.questions[1].clubs[3].name).toBe(answers[1]);
    expect(view).toMatchObject({ score: POINTS[1], over: false });
    expect(sequencesSquares(view)).toEqual([
      ["wrong", "right"],
      ["wrong", "wrong", "wrong", "wrong"],
      [],
    ]);
  });

  it("scores full marks for three from one club each", () => {
    expect(sequencesView(1, { goes: answers })).toMatchObject({ score: MAX, over: true });
    expect(sequencesHistory({ 1: { goes: answers } })).toEqual({ 1: MAX });
    expect(sequencesHistory({ 1: { goes: answers.slice(1) } })).toEqual({});
  });

  it("turns away a record that couldn't have happened", () => {
    expect(sequencesView(1, { goes: [...answers, null] })).toBeNull();
    expect(
      readSequences({ goes: Array.from({ length: QUESTIONS * POINTS.length + 1 }, () => null) }),
    ).toBeNull();
    expect(readSequences({ goes: [1] })).toBeNull();
    expect(readSequences("x")).toBeNull();
  });

  it("finds a club by its other names", () => {
    const found = (typed: string) => suggest(SCOTTISH, typed, 2, new Set()).map((c) => c.n);
    expect(found("hibernian")).toEqual(["Hibs"]);
    expect(found("caley")).toEqual(["Inverness"]);
    expect(found("morton")).toEqual(["Greenock Morton"]);
    expect(found("queens p")).toEqual(["Queen's Park"]);
  });
});
