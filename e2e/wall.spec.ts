import { expect, test, type Page } from "@playwright/test";

import { split } from "../lib/names";
import { wallOn } from "../lib/server/schedule";
import { today } from "./play";

const wall = wallOn(today());
const clubs = wall.some((g) => g.t.startsWith("Clubs"));
const tile = (page: Page, name: string) => {
  const { first, last } = clubs ? { first: "", last: name } : split(name);
  return page
    .getByRole("main")
    .getByRole("button", { name: first ? `${first} ${last}` : last, exact: true });
};
async function pick(page: Page, names: string[]) {
  for (const n of names) await tile(page, n).click();
}

test("hints how close a wrong four is, and all ten points can be had", async ({ page }) => {
  await page.goto("/wall");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByText("Pick four.")).toBeVisible();

  const nearly = [...wall[0].m.slice(0, 3), wall[1].m[0]];
  await pick(page, nearly);
  await expect(page.getByText("One away.")).toBeVisible();
  // It stays up while the next four are picked
  await pick(page, wall[0].m.slice(0, 2));
  await expect(page.getByText("One away.")).toBeVisible();
  await pick(page, wall[0].m.slice(2));
  await expect(page.getByText("In.", { exact: true })).toBeVisible();

  await pick(page, wall[1].m);
  await expect(page.getByText("In. Three lives now.")).toBeVisible();
  await pick(page, [...wall[2].m.slice(0, 2), ...wall[3].m.slice(0, 2)]);
  await expect(page.getByText("Two away.")).toBeVisible();
  await expect(page.getByRole("img", { name: "2 lives left" })).toBeVisible();
  // The same four again isn't held against them
  await pick(page, [...wall[2].m.slice(0, 2), ...wall[3].m.slice(0, 2)]);
  await expect(page.getByText("Tried those.")).toBeVisible();
  await expect(page.getByRole("img", { name: "2 lives left" })).toBeVisible();
  await pick(page, wall[2].m);

  for (const g of wall) {
    await page.getByRole("button", { name: "Show link" }).click();
    await expect(page.getByText(g.t, { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Got it" }).click();
  }
  await expect(page.getByText("10/10")).toBeVisible();
});

test("the clock keeps going over a reload and stops the game at nought", async ({ page }) => {
  await page.clock.install();
  await page.goto("/wall");
  await page.getByRole("button", { name: "Start" }).click();
  await expect(tile(page, wall[0].m[0])).toBeVisible();
  await page.clock.runFor(60_000);
  await expect(page.getByRole("timer")).toHaveText(/1:(30|29)/);
  await page.reload();
  await expect(page.getByRole("timer")).toHaveText(/1:(30|29|28)/);
  await page.clock.runFor(91_000);
  await expect(page.getByText("0 of 4 found. What links these?")).toBeVisible();
});
