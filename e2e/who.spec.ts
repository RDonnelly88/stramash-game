import { expect, test } from "@playwright/test";

import { squadOn } from "../lib/server/data";
import { whoOn } from "../lib/server/schedule";
import { name, today } from "./play";

const answer = squadOn(today()).find((p) => p.id === whoOn(today()))!;
const others = squadOn(today()).filter(
  (p) => p !== answer && /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(p.id),
);

test("a guess is marked, kept over a reload, and the right one ends the day", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await expect(page.getByText("8 guesses left")).toBeVisible();
  await name(page, others[0].id);
  await expect(page.getByText("7 guesses left")).toBeVisible();

  await page.reload();
  await expect(page.getByText("7 guesses left")).toBeVisible();
  await expect(page.getByText(others[0].id, { exact: true })).toBeVisible();
  // Nobody can be guessed twice
  await page.getByRole("combobox").fill(others[0].id);
  await expect(page.getByRole("option", { name: others[0].id, exact: true })).toHaveCount(0);

  await name(page, answer.id);
  await expect(page.getByText("2/8")).toBeVisible();
  await expect(page.getByText(`${answer.id}, ${answer.club}.`)).toBeVisible();
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const shared = await page.evaluate(() => navigator.clipboard.readText());
  expect(shared).toContain(`Stramash #${today()} · Who is it? 2/8`);
  expect(shared).toContain("🟩🟩🟩🟩🟩");
  expect(shared).not.toContain(answer.id);
  // What's shared opens today's game, played already in this browser
  await page.goto(shared.split("\n").at(-1)!);
  expect(page.url()).toContain(`/?s=${today()}`);
  await expect(page.getByText("2/8")).toBeVisible();
});

test("eight wrong guesses tells the answer", async ({ page }) => {
  await page.goto("/");
  for (const p of others.slice(0, 8)) await name(page, p.id);
  await expect(page.getByText("X/8")).toBeVisible();
  await expect(page.getByText(`${answer.id}, ${answer.club}.`)).toBeVisible();
});

test("the box can be worked from the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("8 guesses left")).toBeVisible();
  const box = page.getByRole("combobox");
  await box.fill("mc");
  await expect(page.getByRole("option").first()).toBeVisible();
  await box.press("ArrowDown");
  await expect(page.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await box.press("Enter");
  await expect(page.getByText(/7 guesses left|1\/8/)).toBeVisible();
});

test("someone who isn't in a squad is said not to be, and can't be guessed", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("8 guesses left")).toBeVisible();
  const box = page.getByRole("combobox");
  await box.fill("freckleton");
  await expect(page.getByText("Miguel Freckleton")).toBeVisible();
  await expect(page.getByText("Not in a Premiership squad now.")).toBeVisible();
  await box.press("Enter");
  await expect(page.getByText("8 guesses left")).toBeVisible();
  // Never said of someone who is
  await box.fill(others[0].id);
  await expect(page.getByRole("option", { name: others[0].id, exact: true })).toBeVisible();
  await expect(page.getByText("Not in a Premiership squad now.")).toBeHidden();
});
