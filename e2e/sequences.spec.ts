import { expect, test } from "@playwright/test";

import { sequencesOn } from "../lib/server/schedule";
import { name, today } from "./play";

const careers = sequencesOn(today());
const answers = careers.map((q) => q.c[3][0]);

test("fewer clubs are worth more, and a day is kept and shared", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/sequences");
  await expect(page.getByText("5 points")).toBeVisible();
  await expect(page.getByText(careers[0].c[0][0], { exact: true })).toBeVisible();
  await expect(page.getByText(careers[0].c[1][0], { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Next club" }).click();
  await expect(page.getByText("3 points")).toBeVisible();
  await expect(page.getByText(careers[0].c[1][0], { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByText("3 points")).toBeVisible();
  await name(page, answers[0]);
  await expect(page.getByText("In. 3 points.")).toBeVisible();
  await expect(page.getByText(careers[0].p)).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await expect(page.getByText("2 of 3")).toBeVisible();
  await name(page, answers[1]);
  await expect(page.getByText("In. 5 points.")).toBeVisible();
  await page.getByRole("button", { name: "Next", exact: true }).click();

  await page.getByRole("button", { name: "Next club" }).click();
  await expect(page.getByText("3 points")).toBeVisible();
  await page.getByRole("button", { name: "Next club" }).click();
  await page.getByRole("button", { name: "Show the player" }).click();
  await expect(page.getByText(careers[2].p)).toBeVisible();
  await page.getByRole("button", { name: "Give up" }).click();
  await expect(page.getByText("8/15")).toBeVisible();
  await expect(page.getByText("Missed", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(shared).toContain(`Stramash #${today()} · Sequences 8/15\n⬜🟩\n🟩\n⬜⬜⬜⬜`);
  for (const q of careers) expect(shared).not.toContain(q.p);
});

test("a wrong club can't be tried again, and shows the next one", async ({ page }) => {
  await page.goto("/sequences");
  await name(page, "Brechin City");
  await expect(page.getByText("Not Brechin City.")).toBeVisible();
  await expect(page.getByText(careers[0].c[1][0], { exact: true })).toBeVisible();
  await page.getByRole("combobox").fill("brec");
  await expect(page.getByRole("option")).toHaveCount(0);
});

test("a question can be played from the keyboard", async ({ page }) => {
  await page.goto("/sequences");
  const box = page.getByRole("combobox");
  await box.fill(answers[0]);
  await box.press("ArrowDown");
  await box.press("Enter");
  await expect(page.getByRole("button", { name: "Next", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("2 of 3")).toBeVisible();
  await expect(page.getByRole("button", { name: "Next club" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("3 points")).toBeVisible();
  await expect(page.getByRole("button", { name: "Next club" })).toBeFocused();
});
