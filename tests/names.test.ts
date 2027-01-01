import { describe, expect, it } from "vitest";

import { fold, idOf, longest, slips, split, suggest } from "@/lib/names";

const PEOPLE = [
  { n: "Tomáš Černý" },
  { n: "Gary Mackay-Steven" },
  { n: "Ben Williamson", h: "midfielder" },
  { n: "Ben Williamson", h: "defender" },
  { n: "Bob McHugh", k: "robert mchugh" },
];
const found = (typed: string, taken: string[] = []) =>
  suggest(PEOPLE, typed, 3, new Set(taken)).map(idOf);

describe("names", () => {
  it("are read without accents, capitals or punctuation", () => {
    expect(fold("Nadir Çiftçi")).toBe("nadir ciftci");
    expect(fold("Mark O'Hara")).toBe("mark ohara");
    expect(fold("Kelle Røos-Smith")).toBe("kelle roos smith");
  });

  it("split into first name and surname, and leave a single name whole", () => {
    expect(split("Kevin van Veen")).toEqual({ first: "Kevin", last: "van Veen" });
    expect(split("Jota")).toEqual({ first: "", last: "Jota" });
  });

  it("are sized by their longest word", () => {
    expect(longest("Emmanuel-Thomas")).toBe(8);
    expect(longest("Boyd")).toBe(6);
  });
});

describe("suggestions", () => {
  it("match the start of any word, or another name they go by", () => {
    expect(found("cer")).toEqual(["Tomáš Černý"]);
    expect(found("steven")).toEqual(["Gary Mackay-Steven"]);
    expect(found("robert")).toEqual(["Bob McHugh"]);
    expect(found("amson")).toEqual([]);
  });

  it("wait for enough letters", () => expect(found("ce")).toEqual([]));

  it("tell two men of one name apart, and drop one who's taken", () => {
    expect(found("williamson")).toEqual([
      "Ben Williamson (midfielder)",
      "Ben Williamson (defender)",
    ]);
    expect(found("williamson", ["Ben Williamson (midfielder)"])).toEqual([
      "Ben Williamson (defender)",
    ]);
  });
});

describe("slips", () => {
  it("counts letters wrong, missing and extra", () => {
    expect(slips("shankland", "shankland", 2)).toBe(0);
    expect(slips("shanklnd", "shankland", 2)).toBe(1);
    expect(slips("shnklend", "shankland", 2)).toBe(2);
  });
  it("gives up on lengths too far apart", () => expect(slips("kyogo", "furuhashi", 2)).toBe(3));
});
