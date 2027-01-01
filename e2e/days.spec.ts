import { expect, test } from "@playwright/test";

import { squadPlayer } from "../lib/server/data";
import { whoOn } from "../lib/server/schedule";
import { name, today } from "./play";

test("a day caught up on counts, but not towards a streak", async ({ page }) => {
  test.skip(today() < 2, "There's no earlier day yet");
  const yesterday = squadPlayer(whoOn(today() - 1), today() - 1)!;
  await page.goto("/past");
  await page.getByRole("link", { name: "Who is it?" }).last().waitFor();
  await page.getByRole("main").getByRole("link", { name: "Who is it?" }).first().click();
  await expect(page.getByRole("complementary", { name: "Catch-up" })).toBeVisible();
  await name(page, yesterday.id);
  await expect(page.getByText("1/8")).toBeVisible();
  await page.goto("/stats");
  const card = page.getByRole("region", { name: "Who is it?" });
  await expect(card.getByText("Played").locator("..")).toHaveText(/1/);
  await expect(card.getByText("Streak").locator("..")).toHaveText(/0/);
  await expect(card.getByRole("img", { name: `Day ${today() - 1}: #1, caught up` })).toBeVisible();
});

test("the theme and the sound stay as they're left", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await page.getByRole("button", { name: "Turn sound off" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Turn sound on" })).toBeVisible();
});

test("nothing is wider than the screen", async ({ page }) => {
  // As narrow as a phone gets; the desktop run is the same pages at full width
  if (page.viewportSize()!.width < 600) await page.setViewportSize({ width: 320, height: 640 });
  for (const path of [
    "/",
    "/grid",
    "/sequences",
    "/wall",
    "/vowels",
    "/stats",
    "/past",
    "/data",
    "/nowhere",
  ]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      path,
    ).toBeLessThanOrEqual(0);
  }
});
