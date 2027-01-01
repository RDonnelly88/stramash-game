import { expect, test } from "@playwright/test";

import { cluesOn } from "../lib/server/vowels";
import { today } from "./play";

const clues = cluesOn(today());

test("right, wrong, passed, and out of time", async ({ page }) => {
  await page.clock.install();
  await page.goto("/vowels");
  await page.getByRole("button", { name: "Start" }).click();
  const box = page.getByRole("textbox", { name: "Your answer" });
  await expect(box).toBeFocused();
  await expect(page.getByText(clues[0].c, { exact: true })).toBeAttached();

  await box.fill("nothing like it");
  await box.press("Enter");
  await expect(page.getByText("No.", { exact: true })).toBeVisible();
  await expect(page.getByText(clues[0].c, { exact: true })).toBeAttached();

  await box.fill(clues[0].a);
  await box.press("Enter");
  await expect(page.getByText(/ In\.$/)).toBeVisible();
  await expect(page.getByText(clues[1].c, { exact: true })).toBeAttached();
  await expect(box).toHaveValue("");

  await page.getByRole("button", { name: "Pass" }).click();
  await expect(page.getByText(`It was ${clues[1].a}`)).toBeVisible();

  await page.clock.runFor(121_000);
  await expect(page.getByText("1 right", { exact: true })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: clues[2].a })).toBeVisible();
});
