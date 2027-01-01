import { expect, test } from "@playwright/test";

import { CLUBS } from "../lib/clubs";
import { players } from "../lib/server/data";
import { clubsAt } from "../lib/server/grid";
import { solveGrid } from "../tests/solve";
import { name, today } from "./play";

const label = (i: number) =>
  clubsAt(today(), i)
    .map((k) => CLUBS[k])
    .join(" and ");
const surname = (id: string) => id.replace(/ \(.*/, "").split(" ").slice(1).join(" ");

test("nine who fit fill the grid", async ({ page }) => {
  await page.goto("/grid");
  await expect(page.getByText("9 shots left")).toBeVisible();
  for (const [i, id] of solveGrid(today()).entries()) {
    await page.getByRole("button", { name: label(i) }).click();
    await name(page, id);
    await expect(page.getByRole("button", { name: `${label(i)}, ` })).toContainText(surname(id));
  }
  await expect(page.getByText("9/9")).toBeVisible();
});

test("a miss costs a shot and says why, and giving up shows who fits", async ({ page }) => {
  const pair = clubsAt(today(), 0);
  const misfit = players.find(
    (p) =>
      p.clubs.length === 1 &&
      !pair.includes(p.clubs[0]) &&
      !p.unsure.length &&
      !p.before.noRecord &&
      !p.before.unsure.length &&
      !p.before.clubs.length &&
      !p.hint &&
      /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(p.name),
  )!;
  await page.goto("/grid");
  await page.getByRole("button", { name: label(0) }).click();
  await name(page, misfit.id);
  await expect(page.getByText(`${misfit.name}: only ${CLUBS[misfit.clubs[0]]}.`)).toBeVisible();
  await expect(page.getByText("8 shots left")).toBeVisible();
  await page.getByRole("button", { name: "Give up" }).click();
  await expect(page.getByText("0/9")).toBeVisible();
  await page.getByText(label(0), { exact: false }).last().click();
});
