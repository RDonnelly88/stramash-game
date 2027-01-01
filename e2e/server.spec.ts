import { expect, test } from "@playwright/test";

import { sequencesOn, wallOn, whoOn } from "../lib/server/schedule";
import { tilesOn } from "../lib/server/wall";
import { today } from "./play";

test("the answers aren't there to download", async ({ request }) => {
  for (const file of [
    "players.json",
    "before.json",
    "careers.json",
    "squads.json",
    "walls.json",
    "schedule.json",
    "data/game/walls.json",
    "game/schedule.json",
  ]) {
    expect((await request.get(`/${file}`)).status(), file).toBe(404);
  }
});

test("nothing the pages load gives today away", async ({ page }) => {
  const bodies: Promise<string>[] = [];
  page.on("response", (r) => {
    if (r.url().includes("/names/") || r.request().resourceType() === "image") return;
    bodies.push(r.text().catch(() => ""));
  });
  for (const path of ["/", "/grid", "/sequences", "/wall", "/vowels", "/stats", "/past"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
  }
  const sent = (await Promise.all(bodies)).join("\n");
  expect(sent.length).toBeGreaterThan(100_000);
  expect(sent).not.toContain(whoOn(today()));
  for (const q of sequencesOn(today())) expect(sent).not.toContain(q.p);
  for (const g of wallOn(today())) expect(sent).not.toContain(g.t);
  // Club names are all over the site, so on a day the wall is made of them there's nothing to look for
  if (!wallOn(today()).some((g) => g.t.startsWith("Clubs"))) {
    for (const t of tilesOn(today())) expect(sent).not.toContain(t.name);
  }
});

test("no game is served before its day", async ({ request }) => {
  for (const game of ["who", "grid", "sequences", "wall", "vowels"]) {
    const response = await request.post(`/api/play/${game}`, {
      data: { day: today() + 1, record: {} },
    });
    expect(await response.json(), game).toEqual({ day: today() });
  }
});

test("a request that isn't a game's is turned away", async ({ request }) => {
  expect((await request.post("/api/play/who", { data: "nonsense" })).status()).toBe(400);
  expect(
    (
      await request.post("/api/play/who", { data: { day: today(), record: { guesses: [1] } } })
    ).status(),
  ).toBe(400);
  expect((await request.post("/api/play/toString", { data: {} })).status()).toBe(404);
});

test("the main link goes by the site's name, not the first game's", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Stramash");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Stramash");
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    "content",
    "Daily Scottish football games.",
  );
});
