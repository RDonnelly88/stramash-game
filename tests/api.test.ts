import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST as play } from "@/app/api/play/[game]/route";
import { POST as stats } from "@/app/api/stats/route";
import { GAME_KEYS } from "@/lib/records";
import { sequencesOn, whoOn } from "@/lib/server/schedule";

const post = (body: unknown) =>
  new Request("https://example.test", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const ask = (game: string, body: unknown) =>
  play(post(body), { params: Promise.resolve({ game }) });
const START = {
  who: { guesses: [] },
  grid: { shots: [] },
  sequences: { goes: [] },
  wall: { fours: [], links: [] },
  vowels: { said: [] },
};

// Midday on day 5
beforeEach(() => vi.useFakeTimers({ now: new Date("2026-12-26T12:00:00Z"), toFake: ["Date"] }));
afterEach(() => vi.useRealTimers());

describe("playing a game", () => {
  it("never gives out a day still to come", async () => {
    for (const game of GAME_KEYS) {
      expect(await (await ask(game, { day: 6, record: START[game] })).json(), game).toEqual({
        day: 5,
      });
    }
  });

  it("plays today's and earlier days, and is never kept by a browser on the way", async () => {
    for (const day of [1, 5]) {
      const reply = await ask("who", { day, record: { guesses: [] } });
      expect(reply.headers.get("cache-control")).toBe("no-store");
      expect(await reply.json()).toMatchObject({ day, over: false, left: 8 });
    }
  });

  it("marks earlier days along with it", async () => {
    const past = {
      1: { guesses: [whoOn(1)] },
      2: { guesses: [], ended: true },
      6: { guesses: [whoOn(6)] },
    };
    expect(
      (await (await ask("who", { day: 5, record: { guesses: [] }, past })).json()).history,
    ).toEqual({ 1: 1, 2: null });
  });

  it("turns away what makes no sense", async () => {
    expect((await ask("chess", { day: 5, record: {} })).status).toBe(404);
    expect((await ask("toString", { day: 5, record: {} })).status).toBe(404);
    expect((await ask("who", "not json")).status).toBe(400);
    expect((await ask("who", [])).status).toBe(400);
    for (const game of GAME_KEYS) {
      expect((await ask(game, { day: 5, record: "x" })).status, game).toBe(400);
    }
  });
});

describe("My stats", () => {
  it("marks every game's finished days at once", async () => {
    const past = {
      who: { 4: { guesses: [whoOn(4)] }, 5: { guesses: [] } },
      sequences: { 3: { goes: sequencesOn(3).map((q) => q.c[3][0]) } },
      grid: "rubbish",
    };
    const reply = await (await stats(post({ past }))).json();
    expect(reply).toEqual({
      day: 5,
      games: { who: { 4: 1 }, grid: {}, sequences: { 3: 15 }, wall: {}, vowels: {} },
    });
  });

  it("has nothing for someone new, and turns away what isn't a request", async () => {
    expect((await (await stats(post({}))).json()).games.who).toEqual({});
    expect((await stats(post("not json"))).status).toBe(400);
  });
});
