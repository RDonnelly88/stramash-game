import { expect, test } from "@playwright/test";

import { squadOn, squadPlayer } from "../lib/server/data";
import { whoOn } from "../lib/server/schedule";
import { name, today } from "./play";

const answer = squadOn(today()).find((p) => p.id === whoOn(today()))!;
const other = squadOn(today()).find((p) => p !== answer && /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(p.id))!;

test("a score sent to somebody else is theirs to beat, and then the two are side by side", async ({
  page,
  context,
  browser,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await name(page, other.id);
  await name(page, answer.id);
  await expect(page.getByRole("region", { name: "Head to head" })).toHaveCount(0);
  await page.getByRole("button", { name: "Beat my score" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const sent = await page.evaluate(() => navigator.clipboard.readText());
  expect(sent).not.toContain(answer.id);

  const theirs = await browser.newPage();
  await theirs.goto(sent.split("\n").at(-1)!);
  await expect(theirs.getByRole("complementary", { name: "Challenge" })).toContainText(
    "2/8 to beat",
  );
  await expect(theirs.getByRole("complementary", { name: "Catch-up" })).toHaveCount(0);
  await name(theirs, answer.id);
  const both = theirs.getByRole("region", { name: "Head to head" });
  await expect(both).toContainText("You win!");
  await expect(both).toContainText("You1/8");
  await expect(both).toContainText("Them2/8");
  await theirs.close();
});

test("one opened after its day plays that day, and keeps it out of the streak", async ({
  page,
}) => {
  test.skip(today() < 2, "There's no earlier day yet");
  const day = today() - 1;
  await page.goto(`/?day=${day}&beat=1`);
  await expect(page.getByRole("complementary", { name: "Challenge" })).toContainText("1/8");
  await expect(page.getByRole("complementary", { name: "Catch-up" })).toBeVisible();
  await name(page, squadPlayer(whoOn(day), day)!.id);
  await expect(page.getByRole("region", { name: "Head to head" })).toContainText("A draw.");
});
