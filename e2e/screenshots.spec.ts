import { test, type Page } from "@playwright/test";

import { CLUBS } from "../lib/clubs";
import { split } from "../lib/names";
import { squadOn } from "../lib/server/data";
import { clubsAt } from "../lib/server/grid";
import { sequencesOn, whoOn, wallOn } from "../lib/server/schedule";
import { cluesOn } from "../lib/server/vowels";
import { solveGrid } from "../tests/solve";
import { name, today } from "./play";

// The visual record, in both themes. Look at these after any visual change.
for (const theme of ["light", "dark"] as const) {
  test.describe(theme, () => {
    test.use({ colorScheme: theme });

    async function snap(page: Page, title: string, project: string) {
      await page.waitForLoadState("networkidle");
      // Fades still run with motion reduced, some of them one after another
      await page.waitForTimeout(1200);
      await page.screenshot({
        path: `e2e/screenshots/${project}-${title}-${theme}.png`,
        fullPage: true,
      });
    }

    test("who is it", async ({ page }, { project }) => {
      const answer = whoOn(today());
      const others = squadOn(today()).filter(
        (p) => p.id !== answer && /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(p.id),
      );
      await page.goto("/");
      await page.getByText("8 guesses left").waitFor();
      await snap(page, "who", project.name);
      for (const p of [others[3], others[60], others[120]]) await name(page, p.id);
      await page.getByRole("combobox").fill("mc");
      await page.getByRole("option").first().waitFor();
      await snap(page, "who-guesses", project.name);
      await name(page, answer);
      await page.getByRole("button", { name: "Share" }).waitFor();
      await snap(page, "who-found", project.name);
    });

    test("the grid", async ({ page }, { project }) => {
      await page.goto("/grid");
      const nine = solveGrid(today());
      const pick = (i: number) =>
        page
          .getByRole("button", {
            name: clubsAt(today(), i)
              .map((k) => CLUBS[k])
              .join(" and "),
          })
          .click();
      await page.getByText("9 shots left").waitFor();
      for (const i of [0, 4, 5]) {
        await pick(i);
        await name(page, nine[i]);
      }
      await page.getByText("6 shots left").waitFor();
      await snap(page, "grid", project.name);
      await page.getByRole("button", { name: "Give up" }).click();
      await page.locator("summary").first().click();
      await snap(page, "grid-over", project.name);
    });

    test("sequences", async ({ page }, { project }) => {
      const answers = sequencesOn(today()).map((q) => q.c[3][0]);
      await page.goto("/sequences");
      await page.getByRole("button", { name: "Next club" }).waitFor();
      await snap(page, "sequences", project.name);
      await page.getByRole("button", { name: "Next club" }).click();
      await page.getByText("3 points").waitFor();
      await name(page, "Brechin City");
      await page.getByText("Not Brechin City.").waitFor();
      await snap(page, "sequences-wrong", project.name);
      await name(page, answers[0]);
      await page.getByRole("button", { name: "Next", exact: true }).waitFor();
      await snap(page, "sequences-right", project.name);
      await page.getByRole("button", { name: "Next", exact: true }).click();
      await name(page, answers[1]);
      await page.getByRole("button", { name: "Next", exact: true }).click();
      for (const ask of ["Next club", "Next club", "Show the player", "Give up"]) {
        await page.getByRole("button", { name: ask }).click();
      }
      await page.getByRole("button", { name: "Share" }).waitFor();
      await snap(page, "sequences-over", project.name);
    });

    test("the wall", async ({ page }, { project }) => {
      const wall = wallOn(today());
      const clubs = wall.some((g) => g.t.startsWith("Clubs"));
      const pick = async (names: string[]) => {
        for (const n of names) {
          const { first, last } = clubs ? { first: "", last: n } : split(n);
          await page
            .getByRole("main")
            .getByRole("button", { name: first ? `${first} ${last}` : last, exact: true })
            .click();
        }
      };
      await page.goto("/wall");
      await page.getByRole("button", { name: "Start" }).waitFor();
      await snap(page, "wall-ready", project.name);
      await page.getByRole("button", { name: "Start" }).click();
      await pick(wall[0].m);
      await pick(wall[1].m);
      await pick([...wall[2].m.slice(0, 3), wall[3].m[0]]);
      await page.getByText("One away.").waitFor();
      await pick(wall[2].m.slice(0, 2));
      await snap(page, "wall", project.name);
      await pick(wall[2].m.slice(2));
      await page.getByRole("button", { name: "Show link" }).click();
      await page.getByRole("button", { name: "Got it" }).waitFor();
      await snap(page, "wall-link", project.name);
      await page.getByRole("button", { name: "Got it" }).click();
      for (let i = 0; i < 3; i++) {
        await page.getByRole("button", { name: "Show link" }).click();
        await page.getByRole("button", { name: i ? "Got it" : "Missed it" }).click();
      }
      await page.getByRole("button", { name: "Share" }).waitFor();
      await snap(page, "wall-over", project.name);
    });

    test("missing vowels", async ({ page }, { project }) => {
      const clues = cluesOn(today());
      await page.goto("/vowels");
      await page.getByRole("button", { name: "Start" }).waitFor();
      await snap(page, "vowels-ready", project.name);
      await page.getByRole("button", { name: "Start" }).click();
      const box = page.getByRole("textbox", { name: "Your answer" });
      for (const [i, c] of clues.slice(0, 5).entries()) {
        await box.waitFor();
        if (i % 3 === 2) await page.getByRole("button", { name: "Pass" }).click();
        else {
          await box.fill(c.a);
          await box.press("Enter");
        }
        await page.getByText(clues[i + 1].c, { exact: true }).waitFor({ state: "attached" });
      }
      await snap(page, "vowels", project.name);
      await page.getByRole("button", { name: "Give up" }).click();
      await page.getByRole("button", { name: "Share" }).waitFor();
      await snap(page, "vowels-over", project.name);
    });

    test("the other pages", async ({ page }, { project }) => {
      await page.goto("/");
      await page.getByText("8 guesses left").waitFor();
      await name(page, whoOn(today()));
      await page.getByRole("button", { name: "Share" }).waitFor();
      for (const path of ["stats", "past", "data", "nowhere"]) {
        await page.goto(`/${path}`);
        await snap(page, path, project.name);
      }
    });
  });
}
