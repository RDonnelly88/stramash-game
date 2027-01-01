import { describe, expect, it } from "vitest";

import { cluesOn, vowelsHistory, vowelsView } from "@/lib/server/vowels";
import { consonants, readVowels, says, vowelsSquares } from "@/lib/vowels";

const DAY = 1;
const clues = cluesOn(DAY);
const play = (said: (string | null)[], stopped?: boolean) =>
  vowelsView(DAY, { started: 1, said, ...(stopped && { stopped }) });

describe("an answer", () => {
  it("is right with a slip or two in a long name, and none in a short one", () => {
    expect(says("lawrence shankland", "Lawrence Shankland")).toBe(true);
    expect(says("lawrnce shanklnd", "Lawrence Shankland")).toBe(true);
    expect(says("kris boid", "Kris Boyd")).toBe(true);
    expect(says("ayt", "Ayr")).toBe(false);
    expect(says("", "Ayr")).toBe(false);
  });

  it("needn't say 'and'", () =>
    expect(says("ibrox stadium rangers", "Ibrox Stadium and Rangers")).toBe(true));

  it("is shown as its consonants", () => {
    expect(consonants("Heart of Midlothian")).toBe("HRTFMDLTHN");
    expect(consonants("Dens Park and Dundee")).toBe("DNSPRKDND");
  });
});

describe("missing vowels", () => {
  it("sends one clue at a time and no answers ahead", () => {
    const view = play([])!;
    expect(view).toMatchObject({
      phase: "play",
      clue: { theme: clues[0].theme, text: clues[0].c },
      done: [],
    });
    expect(JSON.stringify(view)).not.toContain(clues[0].a);
    expect(vowelsView(DAY, { said: [] })!.clue).toBeUndefined();
  });

  it("hands back a wrong answer and leaves the clue up", () => {
    const view = play([clues[0].a, "nothing like it"])!;
    expect(view).toMatchObject({ refused: true, right: 1, clue: { text: clues[1].c } });
    expect(JSON.stringify(view)).not.toContain(clues[1].a);
  });

  it("tells the answer to a pass", () => {
    expect(play([null])!.done).toEqual([
      expect.objectContaining({ answer: clues[0].a, right: false }),
    ]);
  });

  it("takes a surname alone for a player", () => {
    const at = clues.findIndex((c) => c.surname);
    const said = [...new Array(at).fill(null), clues[at].surname!];
    expect(play(said)!.done[at].right).toBe(true);
  });

  it("ends on the bell with the clue that was up as missed, or when the clues run out", () => {
    expect(play([clues[0].a], true)).toMatchObject({
      phase: "end",
      right: 1,
      done: [{ right: true }, { right: false, answer: clues[1].a }],
    });
    const all = play(clues.map((c) => c.a))!;
    expect(all).toMatchObject({ phase: "end", right: clues.length });
    expect(vowelsSquares(all).flat()).toHaveLength(clues.length);
    expect(vowelsSquares(all).every((r) => r.length <= 8)).toBe(true);
  });

  it("scores a finished day by how many were right", () => {
    expect(vowelsHistory({ [DAY]: { started: 1, said: [clues[0].a], stopped: true } })).toEqual({
      [DAY]: 1,
    });
    expect(vowelsHistory({ [DAY]: { started: 1, said: [clues[0].a] } })).toEqual({});
    expect(readVowels({ said: [3] })).toBeNull();
  });
});
